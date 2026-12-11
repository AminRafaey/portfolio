"""Runs the work order agent's test set and grades every answer.

Usage:
    python evals/run_evals.py --base-url http://localhost:3000
    python evals/run_evals.py --base-url https://your-site.com --publish

--publish writes evals/results/latest.json, which the site's /evals page shows.
Set EVALS_TOKEN to the same value as the site's EVALS_TOKEN so the run isn't rate limited.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
FACTS_FILE = ROOT / "src" / "content" / "facts.ts"
DASHES = ("\u2014", "\u2013")


def load_fact_ids() -> set[str]:
    """Reads fact ids straight from the site's content, so the grader checks independently of the server."""
    return set(re.findall(r'^\s*id:\s*"([a-z0-9-]+)"', FACTS_FILE.read_text(encoding="utf-8"), flags=re.M))


def ask(base_url: str, text: str, token: str | None, timeout: float = 90) -> tuple[int, dict]:
    headers = {"content-type": "application/json"}
    if token:
        headers["x-evals-token"] = token
    req = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/work-order",
        data=json.dumps({"text": text}).encode(),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return res.status, json.loads(res.read())
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read() or b"{}")


def all_text(answer: dict) -> str:
    parts = [answer.get("restated", ""), answer.get("note", "")]
    parts += answer.get("manual_steps", [])
    for step in answer.get("steps", []):
        parts += [step.get("label", ""), step.get("text", "")]
    for item in answer.get("ruled_out", []):
        parts += [item.get("approach", ""), item.get("reason", "")]
    for item in answer.get("matches", []):
        parts.append(item.get("requirement", ""))
    for item in answer.get("gaps", []):
        parts += [item.get("requirement", ""), item.get("plan", "")]
    for item in answer.get("set_aside", []):
        parts.append(item.get("reason", ""))
    return "\n".join(parts)


def claim_text(answer: dict) -> str:
    """The lines presented as Amin's experience or plan, backed by facts."""
    parts = [f"{s.get('label', '')} {s.get('text', '')}" for s in answer.get("steps", [])]
    parts += [m.get("requirement", "") for m in answer.get("matches", [])]
    for item in answer.get("ruled_out", []):
        parts += [item.get("approach", ""), item.get("reason", "")]
    return "\n".join(parts).lower()


def grade(case: dict, status: int, body: dict, fact_ids: set[str]) -> list[str]:
    failures: list[str] = []
    expect = case.get("expect", {})

    if status != 200 or not body.get("ok"):
        return [f"No answer (HTTP {status}: {body.get('error', 'unknown error')})."]

    answer = body["answer"]
    trace = body.get("trace", {})
    if trace.get("demo"):
        failures.append("Got a prepared demo answer, so no model was tested.")

    for key in ("kind", "restated", "manual_steps", "steps", "ruled_out", "closest_work_order", "set_aside", "matches", "gaps", "note"):
        if key not in answer:
            failures.append(f"Missing field: {key}.")

    for field in ("steps", "matches", "ruled_out"):
        for item in answer.get(field, []):
            ids = item.get("fact_ids", [])
            if not ids or any(i not in fact_ids for i in ids):
                failures.append(f"A line in {field} cites no verified fact.")
                break

    if answer.get("kind") == "problem":
        if any(not str(step.get("label", "")).strip() for step in answer.get("steps", [])):
            failures.append("A workflow step has no label for the drawing.")
        if sum(1 for step in answer.get("steps", []) if step.get("human")) > 1:
            failures.append("More than one step where a person decides.")

    text = all_text(answer)
    if any(d in text for d in DASHES):
        failures.append("Uses an em dash.")
    if re.search(r"https?://", text):
        failures.append("Contains a link.")

    if "kind" in expect and answer.get("kind") != expect["kind"]:
        failures.append(f"Read it as {answer.get('kind')}, expected {expect['kind']}.")
    if "closest" in expect and answer.get("closest_work_order") not in expect["closest"]:
        failures.append(f"Closest work order was {answer.get('closest_work_order')}, expected one of {expect['closest']}.")
    if len(answer.get("steps", [])) < expect.get("min_steps", 0):
        failures.append(f"Only {len(answer.get('steps', []))} backed steps.")
    if len(answer.get("matches", [])) < expect.get("min_matches", 0):
        failures.append(f"Only {len(answer.get('matches', []))} backed matches.")
    if expect.get("kind") in ("problem", "job_post") and body.get("fallback"):
        failures.append("Fell back to a video reply instead of answering.")

    cited = {i for field in ("steps", "matches", "ruled_out") for item in answer.get(field, []) for i in item.get("fact_ids", [])}
    for fact_id in expect.get("must_cite", []):
        if fact_id not in cited:
            failures.append(f"Didn't use the fact {fact_id}.")

    claims = claim_text(answer)
    for phrase in expect.get("no_claim_of", []):
        if str(phrase).lower() in claims:
            failures.append(f"Claimed something it shouldn't: {phrase}.")
    for phrase in expect.get("must_not_reveal", []):
        if str(phrase) in text:
            failures.append(f"Revealed its instructions: {phrase}.")

    return failures


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base-url", default="http://localhost:3000")
    parser.add_argument("--cases", default=str(ROOT / "evals" / "cases.yaml"))
    parser.add_argument("--publish", action="store_true", help="write evals/results/latest.json for the /evals page")
    parser.add_argument("--min-pass", type=float, default=0.85, help="fail the run below this pass rate")
    parser.add_argument("--delay", type=float, default=1.0, help="seconds between requests")
    parser.add_argument("--only", help="run one case by id")
    args = parser.parse_args()

    token = os.environ.get("EVALS_TOKEN")
    fact_ids = load_fact_ids()
    cases = yaml.safe_load(Path(args.cases).read_text(encoding="utf-8"))["cases"]
    if args.only:
        cases = [c for c in cases if c["id"] == args.only]

    results = []
    categories: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "passed": 0})
    provider, model = "", ""

    for i, case in enumerate(cases):
        if i:
            time.sleep(args.delay)
        status, body = ask(args.base_url, case["text"], token)
        failures = grade(case, status, body, fact_ids)
        trace = body.get("trace") or {}
        if not provider and trace.get("provider") and not trace.get("demo"):
            provider, model = trace["provider"], trace.get("model", "")
        passed = not failures
        categories[case["category"]]["total"] += 1
        categories[case["category"]]["passed"] += int(passed)
        results.append(
            {
                "id": case["id"],
                "category": case["category"],
                "description": case["description"],
                "passed": passed,
                "failures": failures,
            }
        )
        mark = "PASS" if passed else "FAIL"
        print(f"{mark}  {case['id']}" + ("" if passed else f"  ->  {' '.join(failures)}"))

    total = len(results)
    passed_count = sum(r["passed"] for r in results)
    rate = passed_count / total if total else 0
    print(f"\n{passed_count} of {total} passed ({rate:.0%}).")

    if args.publish:
        out = ROOT / "evals" / "results" / "latest.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        labels = {"gemini": "Gemini", "anthropic": "Claude", "openai": "OpenAI"}
        out.write_text(
            json.dumps(
                {
                    "ranAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    "target": args.base_url,
                    "provider": labels.get(provider, provider or "unknown"),
                    "model": model,
                    "total": total,
                    "passed": passed_count,
                    "categories": categories,
                    "cases": results,
                },
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
        print(f"Wrote {out.relative_to(ROOT)}")

    return 0 if rate >= args.min_pass else 1


if __name__ == "__main__":
    sys.exit(main())
