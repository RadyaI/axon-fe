import Link from "next/link";

export default function HomePage() {
  return (
    <main className="h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white px-6">
      <div className="flex flex-col items-center text-center gap-6 max-w-md">
        <div className="h-16 w-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-3xl font-black">
          A
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight">
            AXON
          </h1>
          <p className="text-slate-400 text-sm">
            Pantau tingkat fokus siswa secara real-time,
            langsung dari kelas.
          </p>
        </div>

        <Link
          href="/kelas"
          className="mt-4 px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
        >
          Buka Dashboard
        </Link>
      </div>

      <p className="absolute bottom-6 text-xs text-slate-600">
        AXON Engagement Monitoring System
      </p>
    </main>
  );
}