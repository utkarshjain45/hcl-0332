import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Upload,
  X,
  RefreshCw,
} from 'lucide-react';
import { hrmsApi } from '../api/hrmsApi';
import { useToast } from '../context/ToastContext';
import { appConfig } from '../config/appConfig';
import {
  Card,
  Button,
  Badge,
  Input,
  Select,
  Modal,
  EmptyState,
} from '../components/ui';

function createEmptyEmployee(defaultRole) {
  return {
    empId: '',
    emp_name: '',
    stack: '',
    designation: defaultRole,
    email: '',
    password: '',
  };
}

function getRoleTone(designation) {
  const upper = (designation || '').toUpperCase();
  if (upper === 'ADMIN') return 'clay';
  if (upper === 'MANAGER') return 'ochre';
  return 'sage';
}

export default function EmployeesPage() {
  const toast = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lookupId, setLookupId] = useState('');

  const availableRoles = useMemo(() => {
    const fromData = employees.map((e) => e.designation).filter(Boolean);
    return Array.from(new Set([...appConfig.roles, ...fromData]));
  }, [employees]);

  const defaultRole = availableRoles[0] || 'USER';
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | 'bulk'
  const [form, setForm] = useState(() => createEmptyEmployee(defaultRole));
  const [bulkRows, setBulkRows] = useState(() => [createEmptyEmployee(defaultRole)]);
  const [saving, setSaving] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await hrmsApi.getAllEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleLookupById = async (e) => {
    e.preventDefault();
    if (!lookupId.trim()) {
      loadEmployees();
      return;
    }
    setLoading(true);
    try {
      const emp = await hrmsApi.getEmployeeById(lookupId.trim());
      if (emp && emp.empId) {
        setEmployees([emp]);
      } else {
        setEmployees([]);
        toast.info(`No employee found with ID ${lookupId}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm(createEmptyEmployee(defaultRole));
    setModalMode('add');
  };

  const openEdit = (emp) => {
    setForm({
      empId: emp.empId ?? '',
      emp_name: emp.emp_name ?? '',
      stack: emp.stack ?? '',
      designation: emp.designation ?? defaultRole,
      email: emp.email ?? '',
      password: emp.password ?? '',
    });
    setModalMode('edit');
  };

  const openBulk = () => {
    setBulkRows([createEmptyEmployee(defaultRole), createEmptyEmployee(defaultRole)]);
    setModalMode('bulk');
  };

  const handleSaveSingle = async (e) => {
    e.preventDefault();
    if (!form.empId || !form.emp_name) {
      toast.error('Employee ID and Name are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, empId: Number(form.empId) };
      if (modalMode === 'add') {
        const msg = await hrmsApi.addEmployee(payload);
        toast.success(typeof msg === 'string' ? msg : 'Employee added');
      } else {
        await hrmsApi.updateEmployee(payload.empId, payload);
        toast.success(`Employee #${payload.empId} updated`);
      }
      setModalMode(null);
      loadEmployees();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBulk = async (e) => {
    e.preventDefault();
    const valid = bulkRows
      .filter((r) => r.empId && r.emp_name)
      .map((r) => ({ ...r, empId: Number(r.empId) }));

    if (valid.length === 0) {
      toast.error('Add at least one employee with ID and Name.');
      return;
    }

    setSaving(true);
    try {
      const msg = await hrmsApi.addEmployeesBulk(valid);
      toast.success(typeof msg === 'string' ? msg : `${valid.length} employees added`);
      setModalMode(null);
      loadEmployees();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (empId) => {
    if (!window.confirm(`Remove employee #${empId} from the directory?`)) return;
    try {
      const msg = await hrmsApi.deleteEmployee(empId);
      toast.success(typeof msg === 'string' ? msg : 'Employee deleted');
      loadEmployees();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = employees.filter((emp) => {
    const q = search.toLowerCase();
    return (
      !q ||
      String(emp.empId).includes(q) ||
      (emp.emp_name || '').toLowerCase().includes(q) ||
      (emp.stack || '').toLowerCase().includes(q) ||
      (emp.designation || '').toLowerCase().includes(q) ||
      (emp.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-moss">
            Directory
          </p>
          <h1 className="font-display text-3xl font-medium text-espresso mt-1">
            People &amp; Roles
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={loadEmployees}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="secondary" size="sm" onClick={openBulk}>
            <Upload className="w-3.5 h-3.5" />
            Bulk Import
          </Button>
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Add Person
          </Button>
        </div>
      </div>

      {/* Filter & Lookup Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-moss absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, stack, role, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone bg-ivory text-sm text-espresso placeholder:text-moss/60 focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage"
          />
        </div>

        <form onSubmit={handleLookupById} className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Find by ID..."
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-stone bg-ivory text-sm w-36 focus:outline-none focus:ring-2 focus:ring-sage/30"
          />
          <Button type="submit" variant="secondary" size="md">
            Lookup
          </Button>
        </form>
      </div>

      {/* Directory Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-14 text-center text-sm text-moss">Loading directory...</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees match your view"
            description="Add a new employee or clear the search filter to view the full directory."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-sand/50 border-b border-stone text-[11px] uppercase tracking-wider text-moss">
                  <th className="px-6 py-3.5 font-semibold">ID</th>
                  <th className="px-6 py-3.5 font-semibold">Name &amp; Email</th>
                  <th className="px-6 py-3.5 font-semibold">Designation</th>
                  <th className="px-6 py-3.5 font-semibold">Stack</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone/60">
                {filtered.map((emp) => (
                  <tr key={emp.empId} className="hover:bg-sand/30 transition-colors">
                    <td className="px-6 py-4 font-mono-num font-semibold text-espresso">
                      #{emp.empId}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-espresso">{emp.emp_name || '—'}</p>
                      <p className="text-xs text-moss">{emp.email || 'No email'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge tone={getRoleTone(emp.designation)}>
                        {emp.designation || defaultRole}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-moss">{emp.stack || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(emp)}
                          title="Edit"
                          className="p-2 rounded-xl text-moss hover:text-sage hover:bg-sage-soft transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.empId)}
                          title="Delete"
                          className="p-2 rounded-xl text-moss hover:text-clay hover:bg-clay-soft transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        open={modalMode === 'add' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        title={modalMode === 'add' ? 'Add New Employee' : `Edit Employee #${form.empId}`}
        subtitle="Update employee details in the HRMS directory."
      >
        <form onSubmit={handleSaveSingle} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Employee ID *"
              type="number"
              required
              disabled={modalMode === 'edit'}
              value={form.empId}
              onChange={(e) => setForm({ ...form, empId: e.target.value })}
            />
            <Select
              label="Designation"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            >
              {availableRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name *"
              type="text"
              required
              value={form.emp_name}
              onChange={(e) => setForm({ ...form, emp_name: e.target.value })}
            />
            <Input
              label="Tech Stack"
              type="text"
              value={form.stack}
              onChange={(e) => setForm({ ...form, stack: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : modalMode === 'add' ? 'Add Employee' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Import Modal */}
      <Modal
        open={modalMode === 'bulk'}
        onClose={() => setModalMode(null)}
        title="Bulk Import Employees"
        subtitle="Add multiple people to the directory in a single batch."
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSaveBulk} className="space-y-3">
          {bulkRows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center bg-sand/60 border border-stone/70 p-3 rounded-xl"
            >
              <input
                type="number"
                placeholder="ID *"
                value={row.empId}
                onChange={(e) => {
                  const next = [...bulkRows];
                  next[idx] = { ...next[idx], empId: e.target.value };
                  setBulkRows(next);
                }}
                className="px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
              />
              <input
                type="text"
                placeholder="Name *"
                value={row.emp_name}
                onChange={(e) => {
                  const next = [...bulkRows];
                  next[idx] = { ...next[idx], emp_name: e.target.value };
                  setBulkRows(next);
                }}
                className="px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
              />
              <input
                type="text"
                placeholder="Stack"
                value={row.stack}
                onChange={(e) => {
                  const next = [...bulkRows];
                  next[idx] = { ...next[idx], stack: e.target.value };
                  setBulkRows(next);
                }}
                className="px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
              />
              <select
                value={row.designation}
                onChange={(e) => {
                  const next = [...bulkRows];
                  next[idx] = { ...next[idx], designation: e.target.value };
                  setBulkRows(next);
                }}
                className="px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
              >
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <input
                type="email"
                placeholder="Email"
                value={row.email}
                onChange={(e) => {
                  const next = [...bulkRows];
                  next[idx] = { ...next[idx], email: e.target.value };
                  setBulkRows(next);
                }}
                className="px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  placeholder="Password"
                  value={row.password}
                  onChange={(e) => {
                    const next = [...bulkRows];
                    next[idx] = { ...next[idx], password: e.target.value };
                    setBulkRows(next);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg border border-stone bg-white text-xs"
                />
                {bulkRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setBulkRows(bulkRows.filter((_, i) => i !== idx))}
                    className="p-1 text-moss hover:text-clay cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setBulkRows([...bulkRows, createEmptyEmployee(defaultRole)])}
            >
              <Plus className="w-4 h-4" /> Add Row
            </Button>

            <div className="flex gap-2.5">
              <Button type="button" variant="secondary" onClick={() => setModalMode(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Importing...' : `Import ${bulkRows.length} People`}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
