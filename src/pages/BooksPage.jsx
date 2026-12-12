import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/books");
        if (!active) return;
        setBooks(Array.isArray(res) ? res : res?.data || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal memuat daftar buku.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBooks();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Katalog Buku SiPustaka
          </h1>
          <p className="text-sm text-slate-600">
            Daftar koleksi buku yang tersedia di perpustakaan.
          </p>
        </div>

        {token && (
          <Link
            to="/books/new"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + Tambah Buku
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Memuat katalog buku...</p>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada data buku yang tersedia.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const hasCover = Boolean(book.cover_path || book.cover_url || book.cover);
            const coverSrc = book.cover_url || `${API_URL}/books/${book.id}/cover`;

            return (
              <article
                key={book.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full bg-slate-100">
                  {hasCover ? (
                    <img
                      src={coverSrc}
                      alt={`Sampul ${book.title}`}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      Tanpa Sampul
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="space-y-1">
                    <h2 className="line-clamp-1 text-lg font-semibold text-slate-900">
                      {book.title}
                    </h2>
                    <p className="text-sm text-slate-600">
                      Penulis: {book.author || "-"}
                    </p>
                    {book.published_year && (
                      <p className="text-xs text-slate-500">
                        Tahun Terbit: {book.published_year}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        Number(book.stock ?? 0) > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      Stok: {book.stock ?? 0}
                    </span>

                    <Link
                      to={`/books/${book.id}`}
                      className="text-sm font-medium text-primary-600 hover:text-primary-700"
                    >
                      Detail &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}