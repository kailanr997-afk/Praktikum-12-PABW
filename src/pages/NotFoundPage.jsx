import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="mx-auto my-12 max-w-screen-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <h1 className="mb-4 text-7xl font-extrabold tracking-tight text-primary-600">
        404
      </h1>
      <p className="mb-3 text-2xl font-bold text-slate-900">
        Halaman Tidak Ditemukan
      </p>
      <p className="mb-6 text-sm text-slate-500">
        Maaf, rute frontend yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        to="/"
        className="inline-flex rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
      >
        Kembali ke Beranda
      </Link>
    </section>
  );
}