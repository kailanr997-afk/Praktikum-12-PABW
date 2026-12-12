import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchDetail() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/books/${id}`);
        if (!active) return;
        setBook(res?.data || res);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal memuat detail buku.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleBorrow() {
    setActionLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: Number(id) }),
      });
      setSuccessMsg("Buku berhasil dipinjam! Cek status pada menu Peminjaman Saya.");
      setBook((prev) =>
        prev && typeof prev.stock === "number"
          ? { ...prev, stock: Math.max(0, prev.stock - 1) }
          : prev
      );
    } catch (err) {
      setError(err.message || "Gagal meminjam buku.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Yakin ingin menghapus buku ini?")) return;

    setActionLoading(true);
    setError("");
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message || "Gagal menghapus buku.");
      setActionLoading(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Memuat detail buku...</p>;
  }

  if (!book) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || "Data buku tidak ditemukan."}
        </div>
        <Link to="/" className="text-sm font-medium text-primary-600">
          &larr; Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const canManage =
    Boolean(token) &&
    (!book.user_id ||
      Number(book.user_id) === Number(user?.id) ||
      user?.role === "admin");

  const hasCover = Boolean(book.cover_path || book.cover_url || book.cover);
  const coverSrc = book.cover_url || `${API_URL}/books/${book.id}/cover`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/"
        className="inline-block text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        &larr; Kembali ke Katalog
      </Link>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {hasCover && (
          <div className="max-h-80 w-full overflow-hidden bg-slate-100">
            <img
              src={coverSrc}
              alt={`Sampul ${book.judul}`}
              className="h-full w-full object-contain"
            />
          </div>
        )}

        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{book.judul}</h1>
              <p className="text-sm text-slate-600">
                Penulis: <span className="font-medium">{book.penulis}</span>
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Stok Tersedia: {book.stok ?? 0}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">ISBN</dt>
              <dd className="font-medium text-slate-800">{book.isbn || "-"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Penerbit</dt>
              <dd className="font-medium text-slate-800">
                {book.penerbit || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tahun Terbit</dt>
              <dd className="font-medium text-slate-800">
                {book.tahun_terbit || "-"}
              </dd>
            </div>
          </dl>

          {book.deskripsi && (
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-800">Deskripsi</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {book.deskripsi}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            {token ? (
              <button
                type="button"
                disabled={actionLoading || Number(book.stok ?? 0) <= 0}
                onClick={handleBorrow}
                className="cursor-pointer rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {Number(book.stok ?? 0) <= 0
                  ? "Stok Habis"
                  : actionLoading
                    ? "Memproses..."
                    : "Pinjam Buku"}
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-lg border border-primary-600 px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50"
              >
                Login untuk Meminjam
              </Link>
            )}

            {canManage && (
              <>
                <Link
                  to={`/books/${book.id}/edit`}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Ubah Buku
                </Link>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleDelete}
                  className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  Hapus Buku
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}