import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-xs">
      <nav className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-3 lg:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-xl font-bold tracking-tight text-slate-900">
            Si<span className="text-primary-600">Pustaka</span>
          </Link>

          <div className="flex items-center gap-4 text-sm font-medium">
            <Link to="/" className="text-slate-600 hover:text-primary-600">
              Katalog Buku
            </Link>
            {token && (
              <Link to="/loans" className="text-slate-600 hover:text-primary-600">
                Peminjaman Saya
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden text-sm text-slate-600 md:inline">
                  Halo, <strong className="text-slate-900">{user.name}</strong>
                </span>
              )}
              <Link
                to="/books/new"
                className="rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                + Tambah Buku
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}