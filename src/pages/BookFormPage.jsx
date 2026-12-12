import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const ACCEPTED_COVERS = ".jpg,.jpeg,.png";
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    publisher: "",
    published_year: "",
    stock: "1",
    description: "",
  });

  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    async function loadBook() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/books/${id}`);
        if (!active) return;
        const data = res?.data || res;

        setForm({
          title: data.judul || data.title || "",
          author: data.penulis || data.author || "",
          isbn: data.isbn || "",
          publisher: data.penerbit || data.publisher || "",
          published_year: String(
            data.tahun_terbit || data.published_year || "",
          ),
          stock: String(data.stok ?? data.stock ?? "1"),
          description: data.deskripsi || data.description || "",
        });
        
        if (data.cover_path || data.cover_url || data.cover) {
          setPreviewUrl(
            data.cover_url || `${API_URL}/books/${id}/cover?t=${Date.now()}`,
          );
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal memuat data buku.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBook();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e) {
    const selected = e.target.files?.[0] || null;
    if (!selected) {
      setCoverFile(null);
      return;
    }

    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(selected.type)) {
      setError("Format sampul harus JPG, JPEG, atau PNG.");
      e.target.value = "";
      return;
    }

    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran file sampul maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setCoverFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("judul", form.title);
      formData.append("penulis", form.author);
      if (form.isbn) formData.append("isbn", form.isbn);
      if (form.publisher) formData.append("penerbit", form.publisher);
      if (form.published_year) {
        formData.append("tahun_terbit", form.published_year);
      }
      formData.append("stok", form.stock || "0");
      if (form.description) formData.append("deskripsi", form.description);
      if (coverFile) formData.append("cover", coverFile);

      if (isEdit) {
        formData.append("_method", "PATCH");
        await apiRequest(`/books/${id}`, {
          method: "POST",
          body: formData,
        });
        navigate(`/books/${id}`);
      } else {
        const res = await apiRequest("/books", {
          method: "POST",
          body: formData,
        });
        const created = res?.data || res;
        navigate(created?.id ? `/books/${created.id}` : "/");
      }
    } catch (err) {
      setError(err.message || "Gagal menyimpan data buku.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Memuat formulir buku...</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? "Ubah Data Buku" : "Tambah Buku Baru"}
        </h1>
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Batal
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Judul Buku *
          </label>
          <input
            type="text"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Penulis *
            </label>
            <input
              type="text"
              name="author"
              required
              value={form.author}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              ISBN
            </label>
            <input
              type="text"
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Penerbit
            </label>
            <input
              type="text"
              name="publisher"
              value={form.publisher}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Tahun Terbit
            </label>
            <input
              type="number"
              name="published_year"
              value={form.published_year}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Stok *
            </label>
            <input
              type="number"
              name="stock"
              min="0"
              required
              value={form.stock}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Deskripsi
          </label>
          <textarea
            name="description"
            rows="4"
            value={form.description}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Sampul Buku (JPG/JPEG/PNG, maks. 2 MB)
          </label>
          <input
            type="file"
            accept={ACCEPTED_COVERS}
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
          />

          {previewUrl && (
            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
              <img
                src={previewUrl}
                alt="Pratinjau sampul"
                className="max-h-48 rounded object-contain"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Buku"}
          </button>
        </div>
      </form>
    </div>
  );
}
