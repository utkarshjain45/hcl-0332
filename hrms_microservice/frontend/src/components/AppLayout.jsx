import { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  CalendarCheck2,
  ReceiptIndianRupee,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { hrmsApi } from '../api/hrmsApi';
import { appConfig } from '../config/appConfig';
import { Badge } from './ui';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/employees', label: 'People', icon: Users },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/payroll', label: 'Payroll', icon: ReceiptIndianRupee },
];

function getInitials(name, fallbackId) {
  if (!name) return String(fallbackId || 'U').slice(0, 2).toUpperCase();
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [gatewayOnline, setGatewayOnline] = useState(null);

  useEffect(() => {
    let active = true;
    const checkGateway = async () => {
      try {
        await hrmsApi.getWelcome();
        if (active) setGatewayOnline(true);
      } catch {
        if (active) setGatewayOnline(false);
      }
    };
    checkGateway();
    const timer = setInterval(checkGateway, appConfig.gatewayPollMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-linen text-espresso">
      {/* Top Editorial Navigation */}
      <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-md border-b border-stone no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sage text-white flex items-center justify-center shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M4 19L12 5l8 14H4z" strokeLinejoin="round" />
                <path d="M8.5 14.5h7" strokeLinecap="round" />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="font-display text-base font-semibold tracking-tight text-espresso">
                {appConfig.appName}
              </p>
              <p className="text-[11px] text-moss hidden sm:block">{appConfig.appSubtitle}</p>
            </div>
          </div>

          {/* Center Pill Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-sand/80 border border-stone/70">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-ivory text-sage shadow-xs border border-stone/70'
                      : 'text-moss hover:text-espresso'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right: Gateway Status & User Profile */}
          <div className="flex items-center gap-3">
            <div
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sand/70 border border-stone/80 text-[11px] font-medium text-moss"
              title="API Gateway Status"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  gatewayOnline === true
                    ? 'bg-sage'
                    : gatewayOnline === false
                    ? 'bg-clay'
                    : 'bg-ochre animate-pulse'
                }`}
              />
              <span>
                {gatewayOnline === true
                  ? 'Connected'
                  : gatewayOnline === false
                  ? 'Offline'
                  : 'Checking'}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-stone">
              <div className="w-8 h-8 rounded-full bg-sage-soft text-sage font-semibold text-xs flex items-center justify-center border border-sage/15">
                {getInitials(user?.emp_name, user?.empId)}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-espresso max-w-[130px] truncate">
                  {user?.emp_name || `Employee #${user?.empId}`}
                </p>
                <p className="text-[10px] text-moss font-mono-num">
                  #{user?.empId} · {user?.designation || 'USER'}
                </p>
              </div>
              <button
                onClick={logout}
                title="Sign Out"
                className="p-2 rounded-xl text-moss hover:text-clay hover:bg-clay-soft transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-moss hover:bg-sand cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-stone bg-ivory px-4 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive ? 'bg-sage-soft text-sage' : 'text-moss hover:bg-sand'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
            <div className="pt-3 border-t border-stone flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-espresso">
                  {user?.emp_name || `Employee #${user?.empId}`}
                </p>
                <Badge tone="sage" className="mt-1">
                  #{user?.empId} · {user?.designation || 'USER'}
                </Badge>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-clay-soft text-clay text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
