import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LogIn,
  LogOut,
  Search,
  CalendarDays,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { hrmsApi } from '../api/hrmsApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMonthNames } from '../config/appConfig';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  Select,
  EmptyState,
} from '../components/ui';

export default function AttendancePage() {
  const { user } = useAuth();
  const toast = useToast();
  const months = useMemo(() => getMonthNames(), []);

  const now = new Date();
  const [empIdInput, setEmpIdInput] = useState(user?.empId ? String(user.empId) : '');
  const [comment, setComment] = useState('');
  const [statusResult, setStatusResult] = useState(null);

  const [monthlyForm, setMonthlyForm] = useState({
    empId: user?.empId ? String(user.empId) : '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const [monthlySummary, setMonthlySummary] = useState(null);

  const [tab, setTab] = useState('today');
  const [todayList, setTodayList] = useState([]);
  const [allList, setAllList] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadAttendanceLists = useCallback(async () => {
    setLoading(true);
    try {
      const [todayRes, allRes] = await Promise.allSettled([
        hrmsApi.getTodayAllAttendance(),
        hrmsApi.getAllAttendance(),
      ]);
      if (todayRes.status === 'fulfilled' && Array.isArray(todayRes.value)) {
        setTodayList(todayRes.value);
      }
      if (allRes.status === 'fulfilled' && Array.isArray(allRes.value)) {
        setAllList(allRes.value);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendanceLists();
  }, [loadAttendanceLists]);

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!empIdInput) {
      toast.error('Please enter an Employee ID.');
      return;
    }
    try {
      const msg = await hrmsApi.markAttendance({
        empId: Number(empIdInput),
        comment: comment.trim(),
      });
      toast.success(typeof msg === 'string' ? msg : 'Attendance marked');
      setComment('');
      loadAttendanceLists();
      handleCheckStatus(empIdInput);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCheckOut = async () => {
    if (!empIdInput) {
      toast.error('Please enter an Employee ID.');
      return;
    }
    try {
      const msg = await hrmsApi.checkOut(Number(empIdInput));
      toast.success(typeof msg === 'string' ? msg : 'Checked out');
      loadAttendanceLists();
      handleCheckStatus(empIdInput);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCheckStatus = async (targetId = empIdInput) => {
    if (!targetId) {
      toast.error('Enter Employee ID to check today status.');
      return;
    }
    try {
      const data = await hrmsApi.getTodayStatus(Number(targetId));
      setStatusResult(data || { notFound: true, empId: targetId });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleMonthlyReport = async (e) => {
    e.preventDefault();
    if (!monthlyForm.empId) {
      toast.error('Enter Employee ID for monthly summary.');
      return;
    }
    try {
      const data = await hrmsApi.getMonthlyAttendance(
        Number(monthlyForm.empId),
        Number(monthlyForm.month),
        Number(monthlyForm.year)
      );
      setMonthlySummary(data);
    } catch (err) {
      setMonthlySummary(null);
      toast.error(err.message);
    }
  };

  const displayedList = tab === 'today' ? todayList : allList;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-moss">
            Time &amp; Presence
          </p>
          <h1 className="font-display text-3xl font-medium text-espresso mt-1">
            Attendance Tracking
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={loadAttendanceLists}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Logs
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Check-In / Check-Out */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <CardTitle>Daily Check-In &amp; Check-Out</CardTitle>
              <CardDescription>
                Mark attendance, check out, or inspect today&apos;s status.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleMarkAttendance} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Employee ID *"
                  type="number"
                  required
                  placeholder="e.g. 207"
                  value={empIdInput}
                  onChange={(e) => setEmpIdInput(e.target.value)}
                />
                <Input
                  label="Comment (optional)"
                  type="text"
                  placeholder="On time / Remote..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit">
                  <LogIn className="w-4 h-4" />
                  Mark Attendance
                </Button>
                <Button type="button" variant="secondary" onClick={handleCheckOut}>
                  <LogOut className="w-4 h-4" />
                  Check Out
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleCheckStatus(empIdInput)}
                >
                  <Search className="w-4 h-4" />
                  Today&apos;s Status
                </Button>
              </div>
            </form>

            {statusResult && (
              <div className="rounded-xl bg-sand/70 border border-stone p-4 text-xs">
                {statusResult.notFound ? (
                  <p className="text-moss">
                    No attendance marked today for Employee{' '}
                    <span className="font-mono-num font-semibold text-espresso">
                      #{statusResult.empId}
                    </span>
                    .
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-moss block">Employee</span>
                      <span className="font-semibold text-espresso">
                        {statusResult.employee?.emp_name || `#${statusResult.employee?.empId}`}
                      </span>
                    </div>
                    <div>
                      <span className="text-moss block">Date</span>
                      <span className="font-mono-num font-semibold text-espresso">
                        {statusResult.attendanceDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-moss block">In</span>
                      <span className="font-mono-num font-semibold text-sage">
                        {statusResult.inTime || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-moss block">Out</span>
                      <span className="font-mono-num font-semibold text-espresso">
                        {statusResult.outTime || 'Active'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Attendance Report */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ochre-soft text-ochre flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div>
              <CardTitle>Monthly Attendance Summary</CardTitle>
              <CardDescription>
                Verify present days used by automated payroll runs.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleMonthlyReport} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Employee ID *"
                  type="number"
                  required
                  placeholder="207"
                  value={monthlyForm.empId}
                  onChange={(e) => setMonthlyForm({ ...monthlyForm, empId: e.target.value })}
                />
                <Select
                  label="Month"
                  value={monthlyForm.month}
                  onChange={(e) => setMonthlyForm({ ...monthlyForm, month: e.target.value })}
                >
                  {months.map((m, idx) => (
                    <option key={m} value={idx + 1}>
                      {m}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Year"
                  type="number"
                  min="2000"
                  max="2100"
                  value={monthlyForm.year}
                  onChange={(e) => setMonthlyForm({ ...monthlyForm, year: e.target.value })}
                />
              </div>

              <Button type="submit">
                <Search className="w-4 h-4" />
                Get Monthly Summary
              </Button>
            </form>

            {monthlySummary && (
              <div className="rounded-2xl bg-sage-soft/75 border border-sage/20 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-espresso">
                    {monthlySummary.empName || `Employee #${monthlySummary.empId}`}
                  </p>
                  <p className="text-xs text-moss mt-0.5">
                    ID #{monthlySummary.empId} · {monthlySummary.designation || 'USER'} ·{' '}
                    {months[(monthlySummary.month || 1) - 1]} {monthlySummary.year}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase font-semibold text-sage block">
                    Present Days
                  </span>
                  <span className="font-display text-3xl font-medium font-mono-num text-sage">
                    {monthlySummary.presentDays}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Attendance Records Table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-stone flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex gap-1 p-1 bg-sand rounded-xl border border-stone/70">
            <button
              onClick={() => setTab('today')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'today' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss'
              }`}
            >
              Today ({todayList.length})
            </button>
            <button
              onClick={() => setTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'all' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss'
              }`}
            >
              All History ({allList.length})
            </button>
          </div>
        </div>

        {displayedList.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No attendance records found"
            description="Records will appear here once employees check in."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-sand/50 border-b border-stone text-[11px] uppercase tracking-wider text-moss">
                  <th className="px-6 py-3 font-semibold">Record</th>
                  <th className="px-6 py-3 font-semibold">Employee</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">In / Out</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone/60">
                {displayedList.map((rec) => (
                  <tr key={rec.attendanceId} className="hover:bg-sand/30 transition-colors">
                    <td className="px-6 py-3.5 font-mono-num text-xs text-moss">
                      #{rec.attendanceId}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="font-semibold text-espresso">
                        {rec.employee?.emp_name || 'Employee'}
                      </span>{' '}
                      <span className="font-mono-num text-xs text-moss">
                        (#{rec.employee?.empId})
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono-num text-xs text-espresso">
                      {rec.attendanceDate}
                    </td>
                    <td className="px-6 py-3.5 font-mono-num text-xs text-moss">
                      {rec.inTime || '—'} → {rec.outTime || 'Now'}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge tone={rec.outTime ? 'neutral' : 'sage'}>
                        {rec.outTime ? 'Checked Out' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-moss">{rec.comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
