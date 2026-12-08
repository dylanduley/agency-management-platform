import type { LucideIcon } from 'lucide-react';
import { Bell, ChevronDown, FileClock, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, Ticket } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { policies, tickets } from '../data/mock';
import { useAuth } from '../lib/auth';
import { cn } from '../lib/cn';
import { useNotifications } from '../lib/notifications';
import { Avatar } from './ui';

function Counter({ to, icon: Icon, label, value }: { to: string; icon: LucideIcon; label: string; value: number }) {
  return (
    <Link
      to={to}
      title={label}
      aria-label={`${label}: ${value}`}
      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      <Icon size={16} strokeWidth={1.8} />
      {value}
    </Link>
  );
}

function NotificationBell({ unread }: { unread: number }) {
  return (
    <Link
      to="/notifications"
      title={unread ? `${unread} unread notifications` : 'Notifications'}
      aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      className="relative rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      <Bell size={18} strokeWidth={1.8} />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={cn(
          'flex items-center gap-1 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-slate-100',
          open && 'bg-slate-100',
        )}
      >
        <Avatar name={user.name} size="sm" />
        <ChevronDown size={14} className={cn('text-slate-500 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
          <div className="p-1.5">
            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <Settings size={16} className="text-slate-500" /> Settings
            </Link>
            <button
              role="menuitem"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <LogOut size={16} className="text-slate-500" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Topbar({
  isDesktop,
  sidebarCollapsed,
  onMenuClick,
}: {
  isDesktop: boolean;
  sidebarCollapsed: boolean;
  onMenuClick: () => void;
}) {
  const menuLabel = isDesktop ? (sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar') : 'Open menu';
  const MenuIcon = isDesktop ? (sidebarCollapsed ? PanelLeftOpen : PanelLeftClose) : Menu;

  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/clients?q=${encodeURIComponent(q)}` : '/clients');
  };

  const inUnderwriting = policies.filter((p) => p.status === 'Underwriting').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const { unread } = useNotifications();

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-5">
      <button
        onClick={onMenuClick}
        aria-label={menuLabel}
        title={menuLabel}
        aria-controls="app-sidebar"
        aria-expanded={isDesktop ? !sidebarCollapsed : undefined}
        className="-ml-1 shrink-0 rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      >
        <MenuIcon size={20} strokeWidth={1.8} />
      </button>
      <form onSubmit={submit} className="min-w-0 flex-1 sm:mx-auto sm:max-w-xl" role="search">
        <label className="relative block">
          <span className="sr-only">Search clients</span>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients or policy #…"
            className="h-8 w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 text-sm sm:pr-9 outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-3 focus:ring-brand-100"
          />
          <kbd className="absolute right-2 top-1/2 hidden sm:block -translate-y-1/2 rounded border border-slate-300 px-1.5 font-sans text-[11px] leading-4 text-slate-500">
            /
          </kbd>
        </label>
      </form>

      <div className="flex shrink-0 items-center gap-0.5">
        <div className="hidden items-center gap-0.5 sm:flex">
        <Counter to="/policies?status=Underwriting" icon={FileClock} label="Policies in underwriting" value={inUnderwriting} />
        <Counter to="/tickets" icon={Ticket} label="Open tickets" value={openTickets} />
        </div>
        <NotificationBell unread={unread} />
        <span className="mx-1.5 h-5 w-px bg-slate-200 sm:mx-2" />
        <AccountMenu />
      </div>
    </header>
  );
}
