export type CriterionFinding = {
  name: string;
  score: number;
  verdict: "pass" | "warn" | "fail";
  comment: string;
};

export type ReviewResponse = {
  overall_verdict: "pass" | "warn" | "fail";
  overall_score: number;
  summary: string;
  findings: CriterionFinding[];
  recommendations: string[];
};

const verdictStyles: Record<string, string> = {
  pass: "bg-green-100 text-green-800 border-green-200",
  warn: "bg-amber-100 text-amber-800 border-amber-200",
  fail: "bg-red-100 text-red-800 border-red-200",
};

export default function ReviewResult({ result }: { result: ReviewResponse }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Review result</h2>
          <p className="mt-1 text-sm text-slate-600">{result.summary}</p>
        </div>
        <div className="text-right">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${verdictStyles[result.overall_verdict] ?? verdictStyles.warn}`}
          >
            {result.overall_verdict}
          </span>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {result.overall_score}
            <span className="text-base font-normal text-slate-500">/100</span>
          </p>
        </div>
      </div>

      <section className="mt-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Findings
        </h3>
        <ul className="mt-3 space-y-3">
          {result.findings.map((f, i) => (
            <li
              key={i}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${verdictStyles[f.verdict] ?? verdictStyles.warn}`}
                  >
                    {f.verdict}
                  </span>
                  <span className="font-medium text-slate-900">{f.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-700">
                  {f.score}/100
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{f.comment}</p>
            </li>
          ))}
        </ul>
      </section>

      {result.recommendations.length > 0 && (
        <section className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Recommendations
          </h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {result.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
