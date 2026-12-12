import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchLoans() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/loans");
        if (!active) return;
        setLoans(Array.isArray(res) ? res : res?.data || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal memuat data peminjaman.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchLoans();
    return () => {
      active = false;
    };
  }, []);

  async function handleReturn(loanId) {
    setBusyId(loanId);
    setError("");
    setSuccessMsg("");
    try {
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((prev) =>
        prev.map((item) =>
          item.id === loanId ? { ...item, status: "Dikembalikan" } : item
        )
      );
      setSuccessMsg("Status peminjaman berhasil diperbarui menjadi Dikembalikan.");
    } catch (err) {
      setError(err.message || "Gagal memperbarui status peminjaman.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loanId) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;

    setBusyId(loanId);
    setError("");
    setSuccessMsg("");
    try {
      await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
      setLoans((prev) => prev.filter((item) => item.id !== loanId));
      setSuccessMsg("Data peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err.message || "Gagal menghapus peminjaman.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Daftar Peminjaman Buku
          </h1>
          <p className="text-sm text-slate-600">
            Kelola pengembalian dan riwayat peminjaman buku Anda.
          </p>
        </div>

        <Link
          to="/"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Lihat Katalog Buku
        </Link>
      </div>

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

      {loading ? (
        <p className="text-sm text-slate-500">Memuat data peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada catatan peminjaman buku.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loans.map((loan) => {
                const isReturned =
                  String(loan.status || "").toLowerCase() === "dikembalikan";
                const bookTitle =
                  loan.book?.title || loan.book_title || `Buku #${loan.book_id}`;

                return (
                  <tr key={loan.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {loan.book_id ? (
                        <Link
                          to={`/books/${loan.book_id}`}
                          className="hover:text-primary-600 hover:underline"
                        >
                          {bookTitle}
                        </Link>
                      ) : (
                        bookTitle
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {loan.loan_date || loan.created_at?.slice(0, 10) || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isReturned
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {loan.status || "Dipinjam"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {!isReturned && (
                          <button
                            type="button"
                            disabled={busyId === loan.id}
                            onClick={() => handleReturn(loan.id)}
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {busyId === loan.id ? "Proses..." : "Kembalikan"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === loan.id}
                          onClick={() => handleDelete(loan.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}