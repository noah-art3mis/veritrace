import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Methodology & References – Veritrace",
  description:
    "How Veritrace builds an evidence graph, weighs primary sources, and assigns verdicts – plus the research behind it.",
};

const PIPELINE: { n: string; title: string; body: string; color: string }[] = [
  {
    n: "01",
    title: "Segment",
    body: "Veritrace splits the pasted Source into individual factual statements, unpacking lists and spelling out background assumptions (such as “Springfield is a city”). Following document-first pipelines like SAFE, FacTool, and Loki, it extracts claims from the full text rather than starting from a single isolated claim.",
    color: "#97a2b4",
  },
  {
    n: "02",
    title: "Decontextualize & triage",
    body: "Each statement is rewritten to stand on its own with dates, places, and actors filled in, so a fragment like “they seized the airport” becomes searchable without losing essential context. A relevance filter then selects the central, checkable claims – background assumptions remain visible in the graph but are left unchecked, and the system may limit how many claims proceed.",
    color: "#97a2b4",
  },
  {
    n: "03",
    title: "Question",
    body: "For each selected claim, Veritrace generates specific verification questions (subject to system limits). Following AVeriTeC, these question-and-answer branches form the inspectable backbone of the graph.",
    color: "#3ad6e6",
  },
  {
    n: "04",
    title: "Retrieve",
    body: "Breadth search can expand a question with directional HyDE drafts – short hypothetical passages written from both confirming and refuting angles so the search looks for evidence on either side. Depth mode follows leads from secondary reporting or fact-checks toward the original report, such as a wire story, official statement, or public registry, though reaching a primary source is not guaranteed.",
    color: "#34d399",
  },
  {
    n: "05",
    title: "Verify & explain",
    body: "Each retrieved source is tagged for stance, stance confidence, reliability, and source type. A stated rule aggregates qualifying evidence into an advisory verdict for each claim and for the whole Source, leaving the full graph open for the journalist to inspect.",
    color: "#f5b94a",
  },
];

const VERDICTS: { label: string; color: string; body: string }[] = [
  {
    label: "Supported",
    color: "#34d399",
    body: "On a single claim, qualifying evidence – including at least one primary source by default – corroborates it with no qualifying evidence against it. Across the whole Source, Supported claims either face no Refuted claims or carry more than double the relevance weight of Refuted ones.",
  },
  {
    label: "Refuted",
    color: "#fb7185",
    body: "On a single claim, qualifying evidence – including at least one primary source by default – contradicts it with no qualifying evidence for it. Across the whole Source, Refuted claims either face no Supported claims or carry more than double the relevance weight of Supported ones.",
  },
  {
    label: "Conflicting",
    color: "#f5b94a",
    body: "Applies to the whole Source only. Both Supported and Refuted claims have positive relevance-weighted totals, and the smaller total is at least half the larger.",
  },
  {
    label: "Not Enough Evidence",
    color: "#8a94a6",
    body: "On a single claim, no qualifying evidence met the bar – at least one primary source is required by default – or opposing qualifying sources split the claim. Across the whole Source, no claims resolved.",
  },
];

interface Ref {
  key: string;
  title: string;
  detail: string;
  href?: string;
  hrefLabel?: string;
}

const REFERENCES: Ref[] = [
  {
    key: "warren",
    title: "Show Me the Work — Warren, Shklovski & Augenstein, 2025",
    detail:
      "Interviews with professional fact-checkers show they need transparent, replicable evidence trails rather than bare verdict labels. That motivates Veritrace's focus on an inspectable graph over a summary paragraph.",
    href: "https://doi.org/10.1145/3706598.3713277",
    hrefLabel: "doi:10.1145/3706598.3713277",
  },
  {
    key: "AVeriTeC",
    title: "AVeriTeC — Schlichtkrull et al., 2023",
    detail:
      "Real-world web verification dataset of 4,568 claims using four-way labels and question-and-answer evidence trails. Veritrace adapts its verdict set and Q&A structure.",
    href: "https://arxiv.org/abs/2305.13117",
    hrefLabel: "arXiv:2305.13117",
  },
  {
    key: "AVeriTeC-ST",
    title: "The AVeriTeC Shared Task, 2024",
    detail:
      "An open-web verification benchmark run under time and compute limits, showing that automated systems remain research baselines rather than turnkey fact-checkers.",
    href: "https://arxiv.org/abs/2410.23850",
    hrefLabel: "arXiv:2410.23850",
  },
  {
    key: "FEVER",
    title: "FEVER — Thorne et al., 2018",
    detail:
      "Fact Extraction and VERification – 185,000 claims verified against Wikipedia – established the retrieve, select, and verify pattern later adapted to the open web.",
    href: "https://fever.ai/",
    hrefLabel: "fever.ai",
  },
  {
    key: "SAFE",
    title: "Long-form factuality (SAFE) — Google DeepMind, 2024",
    detail:
      "Breaks long text into self-contained facts, filters for relevance, and verifies them via web search. Shapes Veritrace's segmentation, decontextualization, and triage stages.",
    href: "https://arxiv.org/abs/2403.18802",
    hrefLabel: "arXiv:2403.18802",
  },
  {
    key: "HerO",
    title: "HerO / HerO 2 — open-weights AVeriTeC pipeline",
    detail:
      "Open-weights decompose, retrieve, and verify pipeline built for the AVeriTeC open-web task.",
    href: "https://github.com/ssu-humane/HerO",
    hrefLabel: "github.com/ssu-humane/HerO",
  },
  {
    key: "open",
    title: "FacTool · Loki / OpenFactVerification · FActScore",
    detail:
      "Open document-first verification systems from GAIR-NLP and Libr-AI, along with FActScore (which influenced SAFE's decomposition), demonstrating the decompose-and-web-verify approach.",
    href: "https://github.com/GAIR-NLP/factool",
    hrefLabel: "github.com/GAIR-NLP/factool",
  },
  {
    key: "kim",
    title: "Faithful explanations for fact-checking — Kim et al., 2024",
    detail:
      "Shows that zero-shot LLM fact-checking explanations often sound plausible without reflecting the model's actual reasoning, motivating Veritrace's visible evidence trail.",
    href: "https://arxiv.org/abs/2402.07401",
    hrefLabel: "arXiv:2402.07401",
  },
  {
    key: "jacovi",
    title: "Faithful vs plausible — Jacovi & Goldberg, 2020",
    detail:
      "Distinguishes plausible explanations (ones that sound convincing) from faithful ones (true to the underlying process), underpinning Veritrace's choice of an inspectable graph over post-hoc prose.",
    href: "https://aclanthology.org/2020.acl-main.386/",
    hrefLabel: "ACL 2020",
  },
  {
    key: "atanasova",
    title: "Generating fact-checking explanations — Atanasova et al., 2020",
    detail:
      "Early CopeNLU work on jointly predicting veracity and generating explanations for fact-checking.",
    href: "https://aclanthology.org/2020.acl-main.656/",
    hrefLabel: "ACL 2020",
  },
  {
    key: "clue",
    title: "CLUE — Sun et al., 2025 (CopeNLU)",
    detail:
      "Treats uncertainty as something to explain by separating conflicting evidence from insufficient evidence, informing how Veritrace distinguishes Conflicting from Not Enough Evidence.",
    href: "https://arxiv.org/abs/2505.17855",
    hrefLabel: "arXiv:2505.17855",
  },
];

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ink-3)]">
      {children}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-[24px] font-semibold tracking-[-0.01em] text-[var(--ink-1)]">
      {children}
    </h2>
  );
}

export default function MethodologyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div
        className="h-[2px] w-full shrink-0"
        style={{
          background: "linear-gradient(90deg, transparent, var(--accent), transparent 70%)",
        }}
      />
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg-2)]/80 px-6 py-3 backdrop-blur">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-[var(--ink-1)]">
            Veri<span style={{ color: "var(--accent)" }}>trace</span>
          </span>
          <Kicker>Methodology &amp; References</Kicker>
        </Link>
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-2)] transition-colors hover:text-[var(--accent)]"
        >
          ← Workbench
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
        {/* Hero */}

        <h1 className="font-display mt-3 text-[44px] font-semibold leading-[1.05] tracking-[-0.02em] text-[var(--ink-1)]">
          How Veritrace works
        </h1>
        <p className="mt-5 max-w-2xl text-[15px] leading-[1.7] text-[var(--ink-2)]">
          Veritrace turns a pasted Source into a graph of claims, questions, and evidence – viewable
          in Pyramid, Radial, or Constellation layouts. Every verdict is advisory. The graph shows
          how the system reached it so you can inspect the trail and make the final call.
        </p>

        {/* Pipeline */}
        <section className="mt-14">
          <SectionTitle>How the graph is built</SectionTitle>

          <ol className="mt-6 flex flex-col gap-4">
            {PIPELINE.map((step) => (
              <li
                key={step.n}
                className="flex gap-4 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-5 py-4"
              >
                <span
                  className="font-mono text-[13px] font-semibold tabular-nums"
                  style={{ color: step.color }}
                >
                  {step.n}
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold text-[var(--ink-1)]">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-[1.6] text-[var(--ink-2)]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Primary-source bar */}
        <section className="mt-14">
          <SectionTitle>Primary sources and fact-checks</SectionTitle>
          <p className="mt-4 text-[14px] leading-[1.7] text-[var(--ink-2)]">
            By default, a claim needs at least one qualifying primary source – such as a wire
            report, official statement, or public registry – to resolve as Supported or Refuted. A
            source qualifies only if it supports or refutes the claim, is rated high or medium
            reliability, and has a stance confidence of at least 0.5. Third-party fact-checks can
            point the search toward original reporting, though reaching a primary source is not
            guaranteed. An optional fact-check short-circuit (off by default) instead uses matches
            from Google Fact Check directly, without running a fresh search or applying the
            primary-source requirement.
          </p>
        </section>

        {/* Verdict taxonomy */}
        <section className="mt-14">
          <SectionTitle>How verdicts work</SectionTitle>
          <p className="mt-4 text-[14px] leading-[1.7] text-[var(--ink-2)]">
            Veritrace adapts AVeriTeC&apos;s four-way verdicts, using separate rules for individual
            claims and the whole Source. On a single claim, opposing qualifying evidence resolves to
            Not Enough Evidence – Conflicting applies to the whole Source only. For the whole
            Source, Veritrace excludes undecided claims and weights the remaining Supported and
            Refuted claims by relevance. If no claims resolve, the verdict is Not Enough Evidence.
            If both sides have positive totals and the smaller is at least half the larger, the
            verdict is Conflicting – otherwise the larger side wins.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {VERDICTS.map((v) => (
              <div
                key={v.label}
                className="rounded-lg border px-4 py-3"
                style={{ borderColor: `${v.color}3d`, background: `${v.color}0d` }}
              >
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.color }} />
                  <span className="font-display text-[14px] italic" style={{ color: v.color }}>
                    {v.label}
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[var(--ink-2)]">{v.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Scope */}
        <section className="mt-14">
          <SectionTitle>What Veritrace can and can&apos;t check</SectionTitle>
          <p className="mt-4 text-[14px] leading-[1.7] text-[var(--ink-2)]">
            Because Veritrace relies on text and web search, it can check claims documented in
            online primary sources – such as events or official statements – but it cannot
            authenticate media. It does not inspect images, video, or audio, run reverse-image
            searches, or detect synthetic media, so media-provenance and manipulation claims resolve
            to Not Enough Evidence.
          </p>
        </section>

        {/* References */}
        <section className="mt-14">
          <SectionTitle>References</SectionTitle>
          <ul className="mt-6 flex flex-col divide-y divide-[var(--line)]">
            {REFERENCES.map((r) => (
              <li key={r.key} className="py-4">
                <h3 className="text-[13.5px] font-semibold text-[var(--ink-1)]">{r.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[var(--ink-2)]">{r.detail}</p>
                {r.href && (
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block font-mono text-[11px] tracking-wide transition-colors hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    {r.hrefLabel ?? r.href} ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-14 border-t border-[var(--line)] pt-6">
          <Link
            href="/"
            className="mt-3 inline-block font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:underline"
            style={{ color: "var(--accent)" }}
          >
            ← Back to the workbench
          </Link>
        </footer>
      </main>
    </div>
  );
}
