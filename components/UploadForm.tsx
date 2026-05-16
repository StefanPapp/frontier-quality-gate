"use client";

import { useState, FormEvent } from "react";
import ReviewResult, { type ReviewResponse } from "./ReviewResult";

type Criterion = {
  id: string;
  name: string;
  description: string;
};

const DEFAULT_CRITERIA: Criterion[] = [
  {
    id: crypto.randomUUID(),
    name: "Clarity",
    description: "Slides communicate a single clear idea each.",
  },
  {
    id: crypto.randomUUID(),
    name: "Storyline",
    description: "There is a coherent narrative arc from problem to conclusion.",
  },
  {
    id: crypto.randomUUID(),
    name: "Data integrity",
    description: "Charts and numbers are accurate, labelled, and sourced.",
  },
];

export default function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [audience, setAudience] = useState("Executive stakeholders");
  const [goal, setGoal] = useState(
    "Decide whether the presentation is ready to present externally.",
  );
  const [criteria, setCriteria] = useState<Criterion[]>(DEFAULT_CRITERIA);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addCriterion = () => {
    setCriteria((c) => [
      ...c,
      { id: crypto.randomUUID(), name: "", description: "" },
    ]);
  };

  const updateCriterion = (id: string, patch: Partial<Criterion>) => {
    setCriteria((c) => c.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const removeCriterion = (id: string) => {
    setCriteria((c) => c.filter((x) => x.id !== id));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }
    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }

    const cleanCriteria = criteria
      .map((c) => ({ name: c.name.trim(), description: c.description.trim() }))
      .filter((c) => c.name || c.description);

    const form = new FormData();
    form.append("file", file);
    form.append(
      "context",
      JSON.stringify({
        audience: audience.trim(),
        goal: goal.trim(),
        criteria: cleanCriteria,
      }),
    );

    setLoading(true);
    try {
      const res = await fetch("/api/review", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Review failed");
      setResult(data as ReviewResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={onSubmit}
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            1. Upload presentation
          </h2>
          <p className="mb-3 text-sm text-slate-500">PDF only, up to ~20 MB.</p>
          <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center hover:border-brand-500 hover:bg-brand-50">
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <div>
              <p className="font-medium text-slate-700">
                {file ? file.name : "Click to choose a PDF"}
              </p>
              {file && (
                <p className="mt-1 text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </label>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              2. Review context
            </h2>
            <p className="text-sm text-slate-500">
              Tell the reviewer about the audience and the decision the review
              should support.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Audience
              </span>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Goal of the review
              </span>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                3. Quality criteria
              </h2>
              <p className="text-sm text-slate-500">
                Each criterion is scored and commented on by the LLM.
              </p>
            </div>
            <button
              type="button"
              onClick={addCriterion}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              + Add criterion
            </button>
          </div>
          <div className="space-y-3">
            {criteria.map((c, i) => (
              <div
                key={c.id}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[200px_1fr_auto]"
              >
                <input
                  type="text"
                  placeholder={`Criterion ${i + 1}`}
                  value={c.name}
                  onChange={(e) =>
                    updateCriterion(c.id, { name: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <input
                  type="text"
                  placeholder="What does 'good' look like for this criterion?"
                  value={c.description}
                  onChange={(e) =>
                    updateCriterion(c.id, { description: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => removeCriterion(c.id)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={loading || !file}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? "Reviewing..." : "Run quality gate"}
          </button>
        </div>
      </form>

      {result && <ReviewResult result={result} />}
    </div>
  );
}
