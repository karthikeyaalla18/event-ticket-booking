import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1.5 rounded-md text-sm font-medium ${isActive ? 'bg-ink text-paper' : 'hover:bg-line/60'}`;

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <NavLink to="/" className="font-display text-2xl font-extrabold tracking-tight">
            stubs<span className="text-stamp">.</span>
          </NavLink>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={link}>Events</NavLink>
            <NavLink to="/bookings" className={link}>My bookings</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
            <span className="mx-2 hidden text-sm text-muted sm:inline">{user?.name}</span>
            <button onClick={logout} className="rounded-md px-3 py-1.5 text-sm text-muted hover:text-ink">Log out</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
