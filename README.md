# Amin Rafaey, Applied AI Engineer

A portfolio that works like a work order. Visitors write what their team still does by hand, or paste a job post. An agent answers with where I'd start, what I'd rule out, and the closest job I've already closed. Every line it writes has to point to a verified fact about my work, and the page shows how it decided.

## How it works

| File | What it holds |
| --- | --- |
| `src/content/facts.ts` | Everything I've confirmed about my work. The agent can only claim what's here. |
| `src/content/workOrders.ts` | Closed work orders: work that's done and can be proven. |
| `src/content/openWorkOrders.ts` | Open work orders: skills I'm building in public. Never claimed as experience. |
| `src/content/companies/index.ts` | One pre-filled page per company, at `/for/<slug>`. Never indexed by search engines. |
| `src/lib/agent.ts` | Tries each AI provider in order, falls back to the next one if it fails, then to a prepared answer. |
| `src/lib/grounding.ts` | The honesty check. Lines that cite no verified fact are removed. With too few lines left, the visitor is offered a video reply instead. |
| `src/lib/limits.ts` | Rate limits per visitor and a daily token budget for the whole site. |
| `evals/` | The test set and the grader. The latest published run shows at `/evals`. |

## Run it on your computer

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without an AI key, the example problem in the box gets a prepared answer and anything else gets the video reply offer, so you can click through the whole flow.

```bash
npm test        # grounding and input checks
npm run build   # production build
```

## AI keys

The site tries providers in the order set by `AI_PROVIDERS` (default `openai,gemini,anthropic`) and skips any without a key.

1. **OpenAI, the main one.** In the OpenAI platform, create a project just for this site, give it a hard monthly spend limit, and create an API key inside it. Put the key in `OPENAI_API_KEY`. API prompts aren't used for training by default. The default model is `gpt-6.1-terra`; change it with `OPENAI_MODEL`.
2. **Gemini, the backup (optional).** Create a free key in Google AI Studio and put it in `GEMINI_API_KEY`. On the free tier, Google may use prompts to improve its products, which is one reason the page asks visitors to leave out anything confidential.

Voice input (the mic next to "Redraw it") uses the same OpenAI key with the `gpt-transcribe` speech-to-text model, about half a cent per minute of audio. Recordings are capped at two minutes, rate limited per visitor and for the whole site, and never stored: the text goes back into the field for the visitor to check. `VOICE_INPUT=off` hides the mic.

Keys only go in `.env.local` and your hosting settings, never in the code or a chat. `OPENAI_BASE_URL` also accepts any OpenAI-compatible provider.

## Put it online with Vercel

1. Push this repo to GitHub.
2. In Vercel, add a new project and import this repo. It detects Next.js on its own.
3. Add the environment variables from `.env.example` that you use. At least `OPENAI_API_KEY`.
4. Deploy, then add your domain in the project's domain settings. This site lives at www.aminrafaey.com (aminrafaey.com redirects there). To serve it from another address, set `NEXT_PUBLIC_SITE_URL`.

For limits that hold across server instances, add a free Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Also set a monthly spending limit with your AI provider.

## Video replies

"Get a 2-minute video reply" sends JSON to `LEAD_WEBHOOK_URL`:

```json
{ "type": "video_reply_request", "workOrder": "4821", "email": "...", "name": "...", "problem": "...", "receivedAt": "..." }
```

Point it at an n8n, Make or Zapier webhook, or an Airtable automation, that emails you and logs the request. Until it's set, the form tells visitors to email you instead.

## Airtable: a copy of every work order

With `AIRTABLE_TOKEN` and `AIRTABLE_BASE_ID` set, the site saves each answered work order and each video reply request to Airtable, after the visitor already has their answer, and reads the photos for "When I'm not working". Without them nothing is stored and the photo section is hidden.

1. In Airtable, create a personal access token (airtable.com/create/tokens) with the `data.records:read` and `data.records:write` scopes, limited to the portfolio base. Read is for the photos, write is for work orders and video requests.
2. In Vercel, add `AIRTABLE_TOKEN` (the token) and `AIRTABLE_BASE_ID` (the `app...` part of the base's URL), then redeploy.

The base needs three tables. Field names must match:

- **Work orders**: Work order (text, first field), Kind (single select: Problem, Job post, Off topic), Visitor text, Restated, Answer (long text), Closest work order (text), Video reply offered and Instructions in text (checkboxes), Lines removed, Tokens and Seconds (numbers), Provider and Model (text), Received (created time), Status (single select: New, Read, Replied; new rows start as New).
- **Video requests**: Email (first field), Name, Work order, Problem (long text), Status (single select: New, Recording, Sent), Video link (URL), Received (created time).

- **Away from work**: Name (first field, only for you), Photo (attachment), Caption (shown under the photo), Alt text (read out by screen readers), Show (checkbox), Order (number). The section "When I'm not working" shows every row with Show ticked and a photo, sorted by Order, and is hidden when there are none. It is also off while `showAwayFromWork` in `src/content/profile.ts` is false. Photos are served through `/api/away/<record id>`, which re-encodes them (dropping metadata such as a phone's location) and lets the CDN cache them, because Airtable's own file links expire.

`LEAD_WEBHOOK_URL` still works next to Airtable, for a Slack or email notification.

## Evals

```bash
pip install -r evals/requirements.txt
EVALS_TOKEN=your-token python evals/run_evals.py --base-url https://your-site.com --publish
```

`--publish` writes `evals/results/latest.json`. Commit it and `/evals` shows the run. Set the same `EVALS_TOKEN` on the site so a full run isn't rate limited.

In GitHub, add `GEMINI_API_KEY` and `EVALS_TOKEN` as repository secrets and every push runs the test set (`.github/workflows/ci.yml`). When the agent gets something wrong on the live site, add it to `evals/cases.yaml` as a new case.

## Before sharing the site

- [x] Desk hours in `src/content/profile.ts`
- [ ] Aladdin's result numbers and a quote from the sales team in `src/content/workOrders.ts`
- [ ] Testimonials for Voxento and Meetovo
- [ ] Proof links: an Aladdin walkthrough video and eval results
- [x] Booking link (`bookingUrl` in `src/content/profile.ts`, or `NEXT_PUBLIC_BOOKING_URL`)
- [ ] Airtable token and base in Vercel (`AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`), or a webhook in `LEAD_WEBHOOK_URL`
- [ ] Replace the example company page with a real one
- [ ] Run the evals and publish the results
