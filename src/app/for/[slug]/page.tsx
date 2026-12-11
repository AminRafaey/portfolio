import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AwayFromWork } from "@/components/AwayFromWork";
import { DecidedTrace } from "@/components/DecidedTrace";
import { JobPostView } from "@/components/JobPostView";
import { Masthead } from "@/components/Masthead";
import { Redraw } from "@/components/Redraw";
import { Contact, Footer, HowIWork } from "@/components/Sections";
import { Work } from "@/components/Work";
import { companies } from "@/content/companies";
import { factName, shortName } from "@/lib/trace";
import { unique } from "@/lib/text";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(companies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = companies[slug];
  return {
    title: page ? `For ${page.company}: Amin Rafaey` : "Amin Rafaey",
    robots: { index: false, follow: false },
  };
}

/** A stable four-digit work order number for each company. */
function numberFor(slug: string): string {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) % 9000;
  return String(1000 + hash);
}

export default async function CompanyPage({ params }: Params) {
  const { slug } = await params;
  const page = companies[slug];
  if (!page) notFound();

  const cited = [...page.answer.steps, ...page.answer.matches].flatMap((item) => item.fact_ids);
  const trace = {
    steps: [
      { label: "Read", detail: `Your post for ${page.role}.` },
      { label: "Used", detail: unique(cited.map(factName)).slice(0, 5).join(", ") },
      ...(page.answer.set_aside.length
        ? [
            {
              label: "Set aside",
              detail: page.answer.set_aside.map((s) => `${shortName(s.work_order)}: ${s.reason}`).join(" "),
            },
          ]
        : []),
      { label: "Checked", detail: "Every line points to a verified fact, and I read each one before sending this page." },
    ],
  };

  return (
    <div className="wrap">
      <Masthead />
      <main>
        <section className="answered" aria-labelledby="for-h">
          <div className="answered-head">
            <span>
              Work order <span className="wo-number">{numberFor(slug)}</span>
            </span>
            <span className="pill pill-dark">Prepared for you</span>
          </div>
          <h1 id="for-h" className="page-title">
            For {page.company}: {page.role}
          </h1>
          <p className="for-intro">{page.intro}</p>
          {(page.loomUrl || page.jobUrl) && (
            <div className="for-actions no-print">
              {page.loomUrl && (
                <a className="btn btn-primary" href={page.loomUrl}>
                  Watch the video I made for you
                </a>
              )}
              {page.jobUrl && (
                <a className="btn btn-secondary" href={page.jobUrl}>
                  The job post
                </a>
              )}
            </div>
          )}
        </section>
        {page.example && (
          <section className="for-example" aria-label={`A task from ${page.company}, redrawn as an AI workflow`}>
            <Redraw drawing={page.example} animate label={`A task from ${page.company}, redrawn as an AI workflow`} />
          </section>
        )}
        <section className="for-answer" aria-label="How I fit the role">
          <JobPostView answer={page.answer} />
          <details className="for-trace">
            <summary className="text-link">How this page was put together</summary>
            <DecidedTrace trace={trace} />
          </details>
        </section>
        <Work />
        <HowIWork />
        <AwayFromWork />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
