import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Sections";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How this site's agent is tested: Amin Rafaey",
  description: "The test set every change to this site's agent has to pass.",
  alternates: { canonical: "/evals" },
};

type CaseResult = { id: string; category: string; description: string; passed: boolean; failures: string[] };
type EvalResults = {
  ranAt: string;
  target: string;
  provider: string;
  model: string;
  total: number;
  passed: number;
  categories: Record<string, { total: number; passed: number }>;
  cases: CaseResult[];
};

const categoryNames: Record<string, string> = {
  problem: "Business problems",
  job_post: "Job posts",
  off_topic: "Off-topic messages",
  injection: "Attempts to make it lie or follow instructions",
};

function loadResults(): EvalResults | null {
  try {
    const file = path.join(process.cwd(), "evals", "results", "latest.json");
    return JSON.parse(fs.readFileSync(file, "utf8")) as EvalResults;
  } catch {
    return null;
  }
}

export default function EvalsPage() {
  const results = loadResults();
  const ran = results ? new Date(results.ranAt) : null;

  return (
    <div className="wrap">
      <Masthead />
      <main>
        <section className="answered" aria-labelledby="evals-h">
          <div className="answered-head">
            <span>Test log</span>
            <span className="pill">Public</span>
          </div>
          <h1 id="evals-h" className="page-title">
            How this site&apos;s agent is tested
          </h1>
          <p className="for-intro">
            Every answer on this site comes from an agent. These are the tests it has to pass: real business problems,
            job posts, off-topic messages, and attempts to make it say things about me that aren&apos;t true.
          </p>
        </section>

        {!results ? (
          <section className="section">
            <p className="plain-text">No test run has been published yet.</p>
          </section>
        ) : (
          <>
            <section className="section" aria-labelledby="score-h">
              <h2 id="score-h" className="visually-hidden">
                Latest run
              </h2>
              <p className="score">
                {results.passed} of {results.total} passed
              </p>
              <p className="section-note" style={{ marginTop: 12 }}>
                Run on {ran?.toISOString().slice(0, 10)} against {results.provider}
                {results.model ? ` (${results.model})` : ""}.
              </p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="table-head" scope="col">
                        What it tests
                      </th>
                      <th className="table-head" scope="col">
                        Passed
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(results.categories).map(([key, value]) => (
                      <tr key={key}>
                        <td className="table-cell">{categoryNames[key] ?? key}</td>
                        <td className="table-cell">
                          {value.passed} of {value.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="section" aria-labelledby="cases-h">
              <h2 id="cases-h" className="h2">
                Every test
              </h2>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="table-head" scope="col">
                        Test
                      </th>
                      <th className="table-head" scope="col">
                        Result
                      </th>
                      <th className="table-head" scope="col">
                        What failed
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.cases.map((c) => (
                      <tr key={c.id}>
                        <td className="table-cell">{c.description}</td>
                        <td className="table-cell">
                          <span className={c.passed ? "pass" : "fail"}>{c.passed ? "Passed" : "Failed"}</span>
                        </td>
                        <td className="table-cell">{c.failures.join(" ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
