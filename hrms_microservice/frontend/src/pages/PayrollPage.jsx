import { useState, useMemo } from 'react';
import {
  Wallet,
  Calculator,
  History,
  FileText,
  Printer,
  Search,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { hrmsApi } from '../api/hrmsApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  getMonthNames,
  getWorkingDaysInMonth,
} from '../config/appConfig';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Select,
  Modal,
  EmptyState,
} from '../components/ui';

export default function PayrollPage() {
  const { user } = useAuth();
  const toast = useToast();
  const months = useMemo(() => getMonthNames(), []);
  const now = new Date();

  const [activeTab, setActiveTab] = useState('calculate');

  // Salary Structure state
  const [structLookupId, setStructLookupId] = useState(user?.empId ? String(user.empId) : '');
  const [structData, setStructData] = useState(null);
  const [structForm, setStructForm] = useState({
    employeeId: user?.empId ? String(user.empId) : '',
    basicSalary: '',
    hra: '',
    otherAllowance: '',
    pf: '',
    esi: '',
  });

  // Calculate state (Attendance-based only, working days auto-calculated)
  const [calcForm, setCalcForm] = useState({
    employeeId: user?.empId ? String(user.empId) : '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const autoWorkingDays = getWorkingDaysInMonth(calcForm.month, calcForm.year);
  const [latestPayroll, setLatestPayroll] = useState(null);
  const [calcErrorHint, setCalcErrorHint] = useState(null);
  const [payslipEmployee, setPayslipEmployee] = useState(null);

  // History & Payslip state
  const [historyEmpId, setHistoryEmpId] = useState(user?.empId ? String(user.empId) : '');
  const [historyList, setHistoryList] = useState([]);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLookupStructure = async (e) => {
    e.preventDefault();
    if (!structLookupId) return;
    setLoading(true);
    try {
      const data = await hrmsApi.getSalaryStructure(Number(structLookupId));
      setStructData(data);
    } catch {
      setStructData(null);
      toast.error(`Salary structure not found for Employee #${structLookupId}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStructure = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        employeeId: Number(structForm.employeeId),
        basicSalary: Number(structForm.basicSalary),
        hra: Number(structForm.hra || 0),
        otherAllowance: Number(structForm.otherAllowance || 0),
        pf: Number(structForm.pf || 0),
        esi: Number(structForm.esi || 0),
      };
      const saved = await hrmsApi.addSalaryStructure(payload);
      setStructData(saved);
      setStructLookupId(String(payload.employeeId));
      setCalcErrorHint(null);
      toast.success(`Salary structure saved for Employee #${payload.employeeId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculatePayroll = async (e) => {
    e.preventDefault();
    const empId = Number(calcForm.employeeId);
    const month = Number(calcForm.month);
    const year = Number(calcForm.year);
    const totalWorkingDays = autoWorkingDays;

    setLoading(true);
    setCalcErrorHint(null);

    try {
      try {
        await hrmsApi.getSalaryStructure(empId);
      } catch {
        setCalcErrorHint({
          type: 'missing_structure',
          empId,
          message: `No salary structure found for Employee #${empId}. Define their salary structure first.`,
        });
        toast.error(`No salary structure found for Employee #${empId}`);
        return;
      }

      const attendance = await hrmsApi.getMonthlyAttendance(empId, month, year);
      if (attendance && attendance.presentDays === 0) {
        setCalcErrorHint({
          type: 'zero_attendance',
          empId,
          message: `Employee #${empId} has 0 present days in ${months[month - 1]} ${year}. Net salary would be negative after deductions.`,
        });
        toast.error(`0 present days found for Employee #${empId} in ${months[month - 1]} ${year}`);
        return;
      }

      const result = await hrmsApi.calculateFromAttendance({
        empId,
        month,
        year,
        totalWorkingDays,
      });
      setLatestPayroll(result);
      try {
        const emp = await hrmsApi.getEmployeeById(empId);
        setPayslipEmployee(emp || null);
      } catch {
        setPayslipEmployee(null);
      }
      setSelectedPayslip(result);
      toast.success('Payroll calculated and payslip generated!');
    } catch (err) {
      const msg = err.message || 'Calculation failed';
      setCalcErrorHint({
        type: 'generic',
        empId,
        message:
          msg === 'Internal Server Error'
            ? `Payroll could not be calculated for Employee #${empId}. It may already be calculated for ${months[month - 1]} ${year}, or present days may exceed working days.`
            : msg,
      });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadHistory = async (e) => {
    if (e) e.preventDefault();
    if (!historyEmpId) return;
    setLoading(true);
    try {
      const list = await hrmsApi.getPayrollHistory(Number(historyEmpId));
      setHistoryList(Array.isArray(list) ? list : []);
      if (Array.isArray(list) && list.length === 0) {
        toast.info(`No payroll records found for Employee #${historyEmpId}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const goToCreateStructure = (empId) => {
    setStructForm((prev) => ({ ...prev, employeeId: String(empId) }));
    setStructLookupId(String(empId));
    setActiveTab('structure');
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone no-print">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-moss">
            Compensation
          </p>
          <h1 className="font-display text-3xl font-medium text-espresso mt-1">
            Payroll &amp; Payslips
          </h1>
        </div>

        <div className="inline-flex p-1 bg-sand rounded-xl border border-stone/70 self-start">
          <button
            onClick={() => setActiveTab('calculate')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'calculate' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Calculate
          </button>
          <button
            onClick={() => setActiveTab('structure')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'structure' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Salary Structure
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'history' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History
          </button>
        </div>
      </div>

      {/* TAB 1: CALCULATE PAYROLL */}
      {activeTab === 'calculate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <CardTitle>Run Monthly Payroll</CardTitle>
                <CardDescription>
                  Fetches verified attendance and computes net salary automatically.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleCalculatePayroll} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Employee ID *"
                    type="number"
                    required
                    value={calcForm.employeeId}
                    onChange={(e) => setCalcForm({ ...calcForm, employeeId: e.target.value })}
                  />
                  <Select
                    label="Month"
                    value={calcForm.month}
                    onChange={(e) => setCalcForm({ ...calcForm, month: e.target.value })}
                  >
                    {months.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Year"
                    type="number"
                    min="2000"
                    value={calcForm.year}
                    onChange={(e) => setCalcForm({ ...calcForm, year: e.target.value })}
                  />
                </div>

                <div className="rounded-xl bg-sand/70 border border-stone px-4 py-3 flex items-center justify-between text-xs">
                  <span className="text-moss">
                    Auto-calculated Working Days (Mon–Fri in {months[Number(calcForm.month) - 1]}{' '}
                    {calcForm.year})
                  </span>
                  <span className="font-mono-num font-bold text-espresso">
                    {autoWorkingDays} days
                  </span>
                </div>

                {calcErrorHint && (
                  <div className="rounded-xl bg-ochre-soft border border-ochre/25 p-4 text-xs text-espresso space-y-2.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                      <span>{calcErrorHint.message}</span>
                    </div>
                    {calcErrorHint.type === 'missing_structure' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => goToCreateStructure(calcErrorHint.empId)}
                      >
                        Set Up Salary Structure for #{calcErrorHint.empId}
                      </Button>
                    )}
                  </div>
                )}

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                  {loading ? 'Calculating...' : 'Fetch Attendance & Generate Payslip'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Latest Result Preview */}
          <Card className="lg:col-span-6 flex flex-col justify-center">
            <CardContent>
              {latestPayroll ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-stone pb-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sage">
                        Latest Run
                      </span>
                      <h4 className="font-display text-xl font-medium text-espresso mt-0.5">
                        Employee #{latestPayroll.employeeId} ·{' '}
                        {months[(latestPayroll.month || 1) - 1]} {latestPayroll.year}
                      </h4>
                    </div>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => setSelectedPayslip(latestPayroll)}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Open Payslip
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center bg-sand/60 rounded-xl p-3.5 border border-stone/70">
                    <div>
                      <span className="text-[11px] text-moss block">Working</span>
                      <span className="font-mono-num font-bold text-espresso">
                        {latestPayroll.totalWorkingDays}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-moss block">Present</span>
                      <span className="font-mono-num font-bold text-sage">
                        {latestPayroll.presentDays}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-moss block">Absent</span>
                      <span className="font-mono-num font-bold text-clay">
                        {latestPayroll.absentDays}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-moss">Gross Salary</span>
                      <span className="font-mono-num font-semibold text-espresso">
                        {formatCurrency(latestPayroll.grossSalary)}
                      </span>
                    </div>
                    <div className="flex justify-between text-clay">
                      <span>Absence Deduction</span>
                      <span className="font-mono-num">
                        -{formatCurrency(latestPayroll.absentDeduction)}
                      </span>
                    </div>
                    <div className="flex justify-between text-clay">
                      <span>PF + ESI</span>
                      <span className="font-mono-num">
                        -{formatCurrency(Number(latestPayroll.pf || 0) + Number(latestPayroll.esi || 0))}
                      </span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-stone text-base font-bold">
                      <span className="text-espresso">Net Payable</span>
                      <span className="font-mono-num text-sage">
                        {formatCurrency(latestPayroll.netSalary)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={Calculator}
                  title="Ready to calculate"
                  description="Select an employee, month, and year to fetch attendance and generate their payslip."
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: SALARY STRUCTURE */}
      {activeTab === 'structure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Define Salary Structure</CardTitle>
              <CardDescription>
                Configure base compensation and statutory deductions for an employee.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddStructure} className="space-y-3.5">
                <Input
                  label="Employee ID *"
                  type="number"
                  required
                  value={structForm.employeeId}
                  onChange={(e) => setStructForm({ ...structForm, employeeId: e.target.value })}
                />

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Basic Salary *"
                    type="number"
                    required
                    step="0.01"
                    value={structForm.basicSalary}
                    onChange={(e) =>
                      setStructForm({ ...structForm, basicSalary: e.target.value })
                    }
                  />
                  <Input
                    label="HRA"
                    type="number"
                    step="0.01"
                    value={structForm.hra}
                    onChange={(e) => setStructForm({ ...structForm, hra: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="Other Allowance"
                    type="number"
                    step="0.01"
                    value={structForm.otherAllowance}
                    onChange={(e) =>
                      setStructForm({ ...structForm, otherAllowance: e.target.value })
                    }
                  />
                  <Input
                    label="PF"
                    type="number"
                    step="0.01"
                    value={structForm.pf}
                    onChange={(e) => setStructForm({ ...structForm, pf: e.target.value })}
                  />
                  <Input
                    label="ESI"
                    type="number"
                    step="0.01"
                    value={structForm.esi}
                    onChange={(e) => setStructForm({ ...structForm, esi: e.target.value })}
                  />
                </div>

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                  {loading ? 'Saving...' : 'Save Salary Structure'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inspect Salary Structure</CardTitle>
              <CardDescription>
                Look up an employee&apos;s configured compensation breakdown.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleLookupStructure} className="flex gap-2">
                <input
                  type="number"
                  required
                  placeholder="Employee ID"
                  value={structLookupId}
                  onChange={(e) => setStructLookupId(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-sage/30"
                />
                <Button type="submit" variant="secondary">
                  <Search className="w-4 h-4" />
                  Lookup
                </Button>
              </form>

              {structData ? (
                <div className="rounded-2xl border border-stone bg-sand/50 p-5 space-y-2.5 text-sm">
                  <div className="flex justify-between font-semibold text-espresso pb-2.5 border-b border-stone">
                    <span>Employee #{structData.employeeId}</span>
                    <span className="font-mono-num text-sage">
                      Gross:{' '}
                      {formatCurrency(
                        Number(structData.basicSalary || 0) +
                          Number(structData.hra || 0) +
                          Number(structData.otherAllowance || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-moss">Basic Salary</span>
                    <span className="font-mono-num font-medium">
                      {formatCurrency(structData.basicSalary)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-moss">HRA</span>
                    <span className="font-mono-num font-medium">
                      {formatCurrency(structData.hra)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-moss">Other Allowance</span>
                    <span className="font-mono-num font-medium">
                      {formatCurrency(structData.otherAllowance)}
                    </span>
                  </div>
                  <div className="flex justify-between text-clay">
                    <span>PF Deduction</span>
                    <span className="font-mono-num">-{formatCurrency(structData.pf)}</span>
                  </div>
                  <div className="flex justify-between text-clay">
                    <span>ESI Deduction</span>
                    <span className="font-mono-num">-{formatCurrency(structData.esi)}</span>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={Wallet}
                  title="No structure loaded"
                  description="Enter an Employee ID above to inspect their salary structure."
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: PAYROLL HISTORY */}
      {activeTab === 'history' && (
        <Card className="overflow-hidden no-print">
          <div className="p-6 border-b border-stone flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>Payroll History</CardTitle>
              <CardDescription>
                View past payroll runs and open printable payslips.
              </CardDescription>
            </div>

            <form onSubmit={handleLoadHistory} className="flex gap-2">
              <input
                type="number"
                required
                placeholder="Employee ID"
                value={historyEmpId}
                onChange={(e) => setHistoryEmpId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-stone bg-white/80 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
              <Button type="submit" disabled={loading}>
                <Search className="w-4 h-4" />
                Load History
              </Button>
            </form>
          </div>

          {historyList.length === 0 ? (
            <EmptyState
              icon={History}
              title="No history loaded"
              description="Enter an Employee ID and click Load History."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-sand/50 border-b border-stone text-[11px] uppercase tracking-wider text-moss">
                    <th className="px-6 py-3 font-semibold">Period</th>
                    <th className="px-6 py-3 font-semibold">Days (P/W)</th>
                    <th className="px-6 py-3 font-semibold">Gross</th>
                    <th className="px-6 py-3 font-semibold">Deductions</th>
                    <th className="px-6 py-3 font-semibold">Net Salary</th>
                    <th className="px-6 py-3 font-semibold text-right">Payslip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/60">
                  {historyList.map((p) => {
                    const totalDed =
                      Number(p.absentDeduction || 0) + Number(p.pf || 0) + Number(p.esi || 0);
                    return (
                      <tr key={p.id} className="hover:bg-sand/30 transition-colors">
                        <td className="px-6 py-4 font-semibold text-espresso">
                          {months[(p.month || 1) - 1]} {p.year}
                        </td>
                        <td className="px-6 py-4 font-mono-num text-moss">
                          {p.presentDays} / {p.totalWorkingDays}
                        </td>
                        <td className="px-6 py-4 font-mono-num">
                          {formatCurrency(p.grossSalary)}
                        </td>
                        <td className="px-6 py-4 font-mono-num text-clay">
                          -{formatCurrency(totalDed)}
                        </td>
                        <td className="px-6 py-4 font-mono-num font-bold text-sage">
                          {formatCurrency(p.netSalary)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() => setSelectedPayslip(p)}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Printable Payslip Modal */}
      <Modal
        open={Boolean(selectedPayslip)}
        onClose={() => setSelectedPayslip(null)}
        title={
          selectedPayslip
            ? `${months[(selectedPayslip.month || 1) - 1]} ${selectedPayslip.year} Payslip`
            : ''
        }
        subtitle={
          selectedPayslip
            ? `${
                payslipEmployee?.emp_name &&
                payslipEmployee.empId === selectedPayslip.employeeId
                  ? `${payslipEmployee.emp_name} (${payslipEmployee.designation || 'USER'}) · `
                  : ''
              }Employee #${selectedPayslip.employeeId} · Ref #${selectedPayslip.id}`
            : ''
        }
      >
        {selectedPayslip && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3 bg-sand/70 border border-stone/80 rounded-xl p-3.5 text-center text-xs">
              <div>
                <span className="text-moss block">Working Days</span>
                <span className="font-mono-num font-bold text-espresso">
                  {selectedPayslip.totalWorkingDays}
                </span>
              </div>
              <div>
                <span className="text-moss block">Present Days</span>
                <span className="font-mono-num font-bold text-sage">
                  {selectedPayslip.presentDays}
                </span>
              </div>
              <div>
                <span className="text-moss block">Absent Days</span>
                <span className="font-mono-num font-bold text-clay">
                  {selectedPayslip.absentDays}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-moss">Gross Salary</span>
                <span className="font-mono-num font-semibold text-espresso">
                  {formatCurrency(selectedPayslip.grossSalary)}
                </span>
              </div>
              <div className="flex justify-between text-clay">
                <span>Absence Deduction</span>
                <span className="font-mono-num">
                  -{formatCurrency(selectedPayslip.absentDeduction)}
                </span>
              </div>
              <div className="flex justify-between text-clay">
                <span>PF</span>
                <span className="font-mono-num">-{formatCurrency(selectedPayslip.pf)}</span>
              </div>
              <div className="flex justify-between text-clay">
                <span>ESI</span>
                <span className="font-mono-num">-{formatCurrency(selectedPayslip.esi)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-stone text-lg font-bold text-espresso">
                <span>Net Salary</span>
                <span className="font-mono-num text-sage">
                  {formatCurrency(selectedPayslip.netSalary)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 no-print">
              <span className="text-[11px] text-moss">
                Calculated:{' '}
                {selectedPayslip.calculatedAt
                  ? new Date(selectedPayslip.calculatedAt).toLocaleString()
                  : '—'}
              </span>
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print Payslip
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
