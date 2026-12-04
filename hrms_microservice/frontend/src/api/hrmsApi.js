const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const config = {
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
    ...options,
  };

  let res;
  try {
    res = await fetch(url, config);
  } catch {
    throw new Error(
      'Unable to reach the backend gateway. Please ensure all HRMS services are running.'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();
  let data = rawText;

  if (rawText && contentType.includes('application/json')) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = rawText;
    }
  } else if (rawText && (rawText.startsWith('{') || rawText.startsWith('['))) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = rawText;
    }
  }

  if (!res.ok) {
    const errMsg =
      (typeof data === 'object' && data !== null && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return data;
}

export const hrmsApi = {
  // Authentication & Registration
  login: (id, password) => {
    const params = new URLSearchParams({ id: String(id), password });
    return request(`/v1/users/login?${params.toString()}`, { method: 'POST' });
  },
  register: (employee) =>
    request('/v1/users/register', {
      method: 'POST',
      body: JSON.stringify(employee),
    }),

  // Employee Management
  getWelcome: () => request('/v1/users/'),
  getAllEmployees: () => request('/v1/users/employees'),
  getEmployeeById: (id) => request(`/v1/users/get/${id}`),
  addEmployee: (employee) =>
    request('/v1/users/addEmp', {
      method: 'POST',
      body: JSON.stringify(employee),
    }),
  addEmployeesBulk: (employees) =>
    request('/v1/users/addBulk', {
      method: 'POST',
      body: JSON.stringify(employees),
    }),
  updateEmployee: (id, employee) =>
    request(`/v1/users/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(employee),
    }),
  deleteEmployee: (id) =>
    request(`/v1/users/delete/${id}`, {
      method: 'DELETE',
    }),

  // Attendance Management
  markAttendance: ({ empId, attendanceDate, inTime, comment }) =>
    request('/v1/users/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({
        employee: { empId: Number(empId) },
        ...(attendanceDate ? { attendanceDate } : {}),
        ...(inTime ? { inTime } : {}),
        comment: comment || '',
      }),
    }),
  checkOut: (empId) => {
    const params = new URLSearchParams({ empId: String(empId) });
    return request(`/v1/users/attendance/checkout?${params.toString()}`, {
      method: 'POST',
    });
  },
  getTodayStatus: (empId) => request(`/v1/users/attendance/status/${empId}`),
  getTodayAllAttendance: () => request('/v1/users/attendance/today'),
  getAllAttendance: () => request('/v1/users/attendance/all'),
  getMonthlyAttendance: (empId, month, year) => {
    const params = new URLSearchParams({
      month: String(month),
      year: String(year),
    });
    return request(`/v1/users/attendance/monthly/${empId}?${params.toString()}`);
  },

  // Payroll & Salary Structure
  addSalaryStructure: (structure) =>
    request('/api/payroll/structure', {
      method: 'POST',
      body: JSON.stringify(structure),
    }),
  getSalaryStructure: (employeeId) =>
    request(`/api/payroll/structure/${employeeId}`),
  calculateFromAttendance: ({ empId, month, year, totalWorkingDays }) => {
    const params = new URLSearchParams({
      empId: String(empId),
      month: String(month),
      year: String(year),
      totalWorkingDays: String(totalWorkingDays),
    });
    return request(`/api/payroll/calculate-from-attendance?${params.toString()}`, {
      method: 'POST',
    });
  },
  getPayrollHistory: (employeeId) =>
    request(`/api/payroll/history/${employeeId}`),
};
