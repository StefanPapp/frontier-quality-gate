import UploadForm from "@/components/UploadForm";

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Frontier Quality Gate
          </h1>
          <p className="mt-2 text-slate-600">
            Upload a presentation (PDF) and review it against custom criteria
            using an LLM.
          </p>
        </header>

        <UploadForm />
      </div>
    </main>
  );
}
