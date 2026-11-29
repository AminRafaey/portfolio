/**
 * Rate limits per visitor and a daily token budget for the whole site.
 * Uses Upstash Redis when it's configured, so limits hold across server
 * instances. Otherwise it keeps counts in memory, which is fine for a
 * small site but resets when an instance restarts.
 * If the store fails, requests are allowed: your provider's own spend
 * limit is the backstop.
 */

type Store = {
  incr(key: string, ttlSeconds: number, by?: number): Promise<number>;
  get(key: string): Promise<number>;
};

class MemoryStore implements Store {
  private entries = new Map<string, { value: number; expires: number }>();

  async incr(key: string, ttlSeconds: number, by = 1): Promise<number> {
    const now = Date.now();
    const entry = this.entries.get(key);
    if (!entry || entry.expires <= now) {
      this.entries.set(key, { value: by, expires: now + ttlSeconds * 1000 });
      this.sweep(now);
      return by;
    }
    entry.value += by;
    return entry.value;
  }

  async get(key: string): Promise<number> {
    const entry = this.entries.get(key);
    if (!entry || entry.expires <= Date.now()) return 0;
    return entry.value;
  }

  private sweep(now: number) {
    if (this.entries.size < 5000) return;
    for (const [key, entry] of this.entries) if (entry.expires <= now) this.entries.delete(key);
  }
}

class UpstashStore implements Store {
  constructor(private url: string, private token: string) {}

  private async pipeline(commands: (string | number)[][]): Promise<{ result: unknown }[]> {
    const res = await fetch(`${this.url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { authorization: `Bearer ${this.token}`, "content-type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash ${res.status}`);
    return res.json();
  }

  async incr(key: string, ttlSeconds: number, by = 1): Promise<number> {
    const [incr] = await this.pipeline([
      ["INCRBY", key, by],
      ["EXPIRE", key, ttlSeconds, "NX"],
    ]);
    return Number(incr.result ?? 0);
  }

  async get(key: string): Promise<number> {
    const [got] = await this.pipeline([["GET", key]]);
    return Number(got.result ?? 0);
  }
}

const globalForStore = globalThis as unknown as { __portfolioStore?: Store };

function store(): Store {
  if (!globalForStore.__portfolioStore) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    globalForStore.__portfolioStore = url && token ? new UpstashStore(url, token) : new MemoryStore();
  }
  return globalForStore.__portfolioStore;
}

function intEnv(name: string, fallback: number): number {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function checkRateLimit(
  ip: string,
  scope: string,
  limits = { per10: intEnv("RATE_LIMIT_PER_10_MIN", 5), perDay: intEnv("RATE_LIMIT_PER_DAY", 20) },
): Promise<boolean> {
  try {
    const window = Math.floor(Date.now() / 600_000);
    const short = await store().incr(`rl:${scope}:${ip}:${window}`, 600);
    const daily = await store().incr(`rl:${scope}:${ip}:${today()}`, 86_400);
    return short <= limits.per10 && daily <= limits.perDay;
  } catch (error) {
    console.error("[limits] rate limit store failed:", (error as Error).message);
    return true;
  }
}

export async function budgetLeft(): Promise<boolean> {
  try {
    return (await store().get(`budget:${today()}`)) < intEnv("DAILY_TOKEN_BUDGET", 300_000);
  } catch (error) {
    console.error("[limits] budget store failed:", (error as Error).message);
    return true;
  }
}

export async function spendTokens(tokens: number): Promise<void> {
  try {
    await store().incr(`budget:${today()}`, 172_800, Math.max(1, Math.round(tokens)));
  } catch (error) {
    console.error("[limits] budget store failed:", (error as Error).message);
  }
}
