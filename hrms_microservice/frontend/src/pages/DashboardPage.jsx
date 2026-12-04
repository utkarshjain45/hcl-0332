import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck2,
  Clock3,
  ArrowUpRight,
  LogIn,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { hrmsApi } from '../api/hrmsApi';
import { getTimeGreeting, appConfig } from '../config/appConfig';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  EmptyState,
} from '../components/ui';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [employees, setEmployees] = useState([]);
  const [todayList, setTodayList] = useState([]);
  const [myStatus, setMyStatus] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [empRes, todayRes, statusRes] = await Promise.allSettled([
        hrmsApi.getAllEmployees(),
        hrmsApi.getTodayAllAttendance(),
        user?.empId ? hrmsApi.getTodayStatus(user.empId) : Promise.resolve(null),
      ]);

      if (empRes.status === 'fulfilled' && Array.isArray(empRes.value)) {
        setEmployees(empRes.value);
      }
      if (todayRes.status === 'fulfilled' && Array.isArray(todayRes.value)) {
        setTodayList(todayRes.value);
      }
      if (statusRes.status === 'fulfilled') {
        setMyStatus(statusRes.value || null);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.empId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCheckIn = async () => {
    if (!user?.empId) return;
    setActionLoading(true);
    try {
      const msg = await hrmsApi.markAttendance({
        empId: user.empId,
        comment: comment.trim(),
      });
      toast.success(typeof msg === 'string' ? msg : 'Checked in successfully');
      setComment('');
      loadDashboard();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!user?.empId) return;
    setActionLoading(true);
    try {
      const msg = await hrmsApi.checkOut(user.empId);
      toast.success(typeof msg === 'string' ? msg : 'Checked out successfully');
      loadDashboard();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const formattedDate = new Intl.DateTimeFormat(appConfig.locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const attendanceRate =
    employees.length > 0 ? Math.round((todayList.length / employees.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Editorial Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-moss">
            {formattedDate}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-espresso mt-1.5 tracking-tight">
            {getTimeGreeting()}, {user?.emp_name?.split(' ')[0] || `#${user?.empId}`}
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={loadDashboard} disabled={loading}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Sync Workspace
        </Button>
      </div>

      {/* Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personal Attendance Card (Featured Sage Card) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-sage text-white border-sage-dark overflow-hidden relative">
            <div
              className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/8 pointer-events-none"
              aria-hidden="true"
            />
            <CardContent className="space-y-5 relative">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.15em] text-white/75 font-semibold">
                    Your Attendance Today
                  </span>
                  <h2 className="font-display text-2xl font-medium mt-1">
                    {myStatus
                      ? myStatus.outTime
                        ? 'Checked Out'
                        : 'Checked In'
                      : 'Not Marked Yet'}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-mono-num">
                  <Clock3 className="w-3 h-3" />
                  #{user?.empId}
                </span>
              </div>

              {myStatus && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-white/10 p-3 text-xs">
                  <div>
                    <span className="text-white/70 block">In Date</span>
                    <span className="font-mono-num font-semibold">
                      {myStatus.inTime || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-white/70 block">Out Date</span>
                    <span className="font-mono-num font-semibold">
                      {myStatus.outTime || 'Active'}
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-1">
                <input
                  type="text"
                  placeholder="Optional check-in note (e.g. Working from office)"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/12 border border-white/20 text-xs text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={handleCheckIn}
                    disabled={actionLoading}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-ivory text-sage hover:bg-sand font-semibold text-xs transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Check In
                  </button>
                  <button
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-semibold text-xs transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Check Out
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Compact Metric Strip */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-moss">
                  <span className="text-xs font-medium">Directory</span>
                  <Users className="w-4 h-4 text-sage" />
                </div>
                <p className="font-display text-3xl font-medium text-espresso mt-2 font-mono-num">
                  {employees.length}
                </p>
                <Link
                  to="/employees"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:underline mt-2"
                >
                  Open people <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-moss">
                  <span className="text-xs font-medium">Present Today</span>
                  <CalendarCheck2 className="w-4 h-4 text-sage" />
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="font-display text-3xl font-medium text-espresso font-mono-num">
                    {todayList.length}
                  </p>
                  <span className="text-xs font-mono-num text-moss">({attendanceRate}%)</span>
                </div>
                <Link
                  to="/payroll"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:underline mt-2"
                >
                  Run payroll <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right: Today's Roster */}
        <Card className="lg:col-span-7 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Attendance Roster</CardTitle>
              <CardDescription>
                Employees who have marked attendance for today.
              </CardDescription>
            </div>
            <Link
              to="/attendance"
              className="text-xs font-semibold text-sage hover:underline inline-flex items-center gap-1"
            >
              Full log <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>

          <div className="flex-1">
            {todayList.length === 0 ? (
              <EmptyState
                icon={CalendarCheck2}
                title="No check-ins recorded yet"
                description="Once employees mark their attendance for today, they will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone/70 text-[11px] uppercase tracking-wider text-moss bg-sand/40">
                      <th className="px-6 py-3 font-semibold">Employee</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">In / Out</th>
                      <th className="px-6 py-3 font-semibold">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone/60">
                    {todayList.slice(0, 7).map((item) => (
                      <tr key={item.attendanceId} className="hover:bg-sand/35 transition-colors">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-espresso">
                            {item.employee?.emp_name || 'Employee'}
                          </p>
                          <p className="text-xs font-mono-num text-moss">
                            #{item.employee?.empId}
                          </p>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge tone={item.outTime ? 'neutral' : 'sage'}>
                            {item.outTime ? 'Checked Out' : 'Active'}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 font-mono-num text-xs text-moss">
                          {item.inTime || '—'} → {item.outTime || 'Now'}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-moss max-w-[180px] truncate">
                          {item.comment || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
