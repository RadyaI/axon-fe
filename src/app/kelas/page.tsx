import Link from "next/link";

const KELAS_LIST = [
  { id: "10-1", nama: "Kelas 10-1", jumlahSiswa: 5 },
];

export default function KelasListPage() {
  return (
    <main className="min-h-screen w-full bg-slate-950 px-6 py-10">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Pilih Kelas</h1>
          <p className="text-slate-400 text-sm mt-1">
            Pilih kelas yang ingin dipantau
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {KELAS_LIST.map((kelas) => (
            <Link
              key={kelas.id}
              href={`/kelas/${kelas.id}`}
              className="rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col gap-2 hover:border-emerald-500 transition-colors"
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                {kelas.nama.split(" ")[1]?.[0] ?? "K"}
              </div>
              <span className="text-lg font-bold text-white">
                {kelas.nama}
              </span>
              <span className="text-sm text-slate-500">
                {kelas.jumlahSiswa} kursi dipantau
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}