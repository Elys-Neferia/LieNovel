import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../api/axiosClient';
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA1IzsJu_gKsRjbtTlHlwDtZ3n3eE-1GctfyD0_QCU8PQWG2ZW5zq7Ne51n6EC4aj6_R1T-dnLESNbhA_8zOWYKJJ6bwV-4aExxIcQL6KmzdWTj6x35stz9mT783O8mkYlWXJsufKao5kexr07Y0d9Rk_9X_BxELctMJlNk5z9yArNNZggbX4bJl4RbZii1yL0-Vb1iYV5gWJNyCldNuq-Z-W1n9MIWX15m9i5IcIOzfR71AnjXe2nnrA';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/library?search=${encodeURIComponent(search.trim())}` : '/library');
  };

  const navLinkClass = (path) =>
    location.pathname === path
      ? 'text-primary border-b-2 border-primary font-bold pb-1 transition-colors duration-200'
      : 'text-on-surface-variant font-medium hover:text-secondary transition-colors duration-200';

  return (
    <header className="bg-surface/85 text-primary top-0 sticky backdrop-blur-md border-b border-outline-variant/30 shadow-sm z-50">
      <div className="flex justify-between items-center w-full px-6 py-4 max-w-container-max mx-auto">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-headline-md text-headline-md font-bold text-primary tracking-tight"
          >
            <img alt="Lumie Logo" className="w-8 h-8 object-contain" src={LUMIE_LOGO} />
            <span>Lumie</span>
          </Link>
          <nav className="hidden md:flex gap-5">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/library" className={navLinkClass('/library')}>
              Thư viện
            </Link>
            <Link to="/bookshelf" className={navLinkClass('/bookshelf')}>
              Tủ sách
            </Link>
            <Link to="/studio" className={navLinkClass('/studio')}>
              Đăng truyện
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <form onSubmit={handleSearch} className="relative hidden sm:block">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-low text-body-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-on-surface"
              placeholder="Tìm truyện..."
              type="text"
            />
          </form>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
             to="/profile"
             className="flex items-center gap-2 hover:opacity-85 transition-opacity"
             title="Trang cá nhân"
           >
             <div className="w-8 h-8 rounded-full bg-surface-container-high border border-primary/50 overflow-hidden flex items-center justify-center">
               {user.avatar_url ? (
                 <img
                   src={getImageUrl(user.avatar_url)}
                   alt={user.display_name || user.username}
                   className="w-full h-full object-cover"
                 />
               ) : (
                 <span className="text-ui-small font-bold text-primary">
                   {(user.display_name || user.username).charAt(0).toUpperCase()}
                 </span>
               )}
             </div>
             <span className="text-ui-small text-on-surface font-medium hidden md:inline">
               {user.display_name || user.username}
             </span>
           </Link>
              <button
                onClick={logout}
                className="font-ui-small text-error hover:underline"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="font-ui-medium text-ui-medium text-on-surface-variant hover:text-secondary transition-colors duration-200"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                className="bg-primary text-on-primary px-4 py-1.5 rounded-lg font-ui-medium text-ui-medium hover:bg-primary/90 transition-colors shadow-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}