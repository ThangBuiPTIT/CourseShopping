import { useEffect, useState } from "react";

const defaultAvatar =
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=120&q=80";

const Header = ({ isAuthenticated, userRole, currentPath, onNavigate, onLogout }) => {
  const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem("profileAvatarUrl") || "");
  const [searchKeyword, setSearchKeyword] = useState("");

  const handleSearchSubmit = () => {
    const keyword = searchKeyword.trim();
    const query = keyword ? `?keyword=${encodeURIComponent(keyword)}` : "";
    onNavigate(`/courses/search${query}`);
  };

  useEffect(() => {
    const syncAvatar = () => {
      setAvatarUrl(localStorage.getItem("profileAvatarUrl") || "");
    };

    syncAvatar();
    window.addEventListener("storage", syncAvatar);
    window.addEventListener("profile-updated", syncAvatar);

    return () => {
      window.removeEventListener("storage", syncAvatar);
      window.removeEventListener("profile-updated", syncAvatar);
    };
  }, []);

  const linkClass = (path) =>
    `text-sm font-medium transition ${currentPath === path ? "text-blue-600" : "text-slate-600 hover:text-blue-600"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
        <button onClick={() => onNavigate("/courses")} className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-xs text-white">▣</span>
          EnglishMastery
        </button>

        <nav className="hidden items-center gap-4 sm:flex sm:gap-6">
          <button onClick={() => onNavigate("/flash-cards")} className={linkClass("/flash-cards")}>
            Flash card
          </button>
          <button onClick={() => onNavigate("/courses")} className={linkClass("/courses")}>
            Khóa học
          </button>

          {isAuthenticated && userRole === "admin" && (
            <button onClick={() => onNavigate("/admin")} className={linkClass("/admin")}>
              Admin
            </button>
          )}
        </nav>

        <div className="hidden flex-1 justify-center md:flex">
          <div className="flex w-full max-w-2xl items-center gap-3">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">🔍</span>
              <input
                type="text"
                placeholder="Tìm kiếm khóa học..."
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSearchSubmit();
                  }
                }}
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              onClick={handleSearchSubmit}
              className="whitespace-nowrap rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Tìm
            </button>

            {isAuthenticated && (
              <button
                onClick={() => onNavigate("/my-courses")}
                className="whitespace-nowrap rounded-full border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-400 hover:text-blue-600"
              >
                Khóa học của tôi
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!isAuthenticated ? (
            <>
              <button
                onClick={() => onNavigate("/login")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  currentPath === "/login" ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Login
              </button>
              <button
                onClick={() => onNavigate("/register")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  currentPath === "/register" ? "bg-blue-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                Register
              </button>
            </>
          ) : (
            <>
              <button
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Thông báo"
              >
                🔔
              </button>
              <button
                onClick={() => onNavigate("/profile")}
                className="hidden h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-blue-100 text-sm text-blue-700 transition hover:bg-blue-200 sm:flex"
                title="Chỉnh sửa profile"
              >
                <img src={avatarUrl || defaultAvatar} alt="Profile" className="h-full w-full object-cover" />
              </button>
              <button
                onClick={onLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-400 hover:text-blue-600"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;