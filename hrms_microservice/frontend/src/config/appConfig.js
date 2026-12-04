export const appConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'HRMS Portal',
  appSubtitle: import.meta.env.VITE_APP_SUBTITLE || 'People · Attendance · Payroll',
  locale: import.meta.env.VITE_LOCALE || 'en-IN',
  currency: import.meta.env.VITE_CURRENCY || 'INR',
  gatewayPollMs: Number(import.meta.env.VITE_GATEWAY_POLL_MS) || 30000,
  roles: (import.meta.env.VITE_ROLES || 'USER,MANAGER,ADMIN')
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean),
};

export function formatCurrency(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat(appConfig.locale, {
    style: 'currency',
    currency: appConfig.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function getMonthNames(locale = appConfig.locale) {
  return Array.from({ length: 12 }, (_, idx) =>
    new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, idx, 1))
  );
}

export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getWorkingDaysInMonth(month, year) {
  const m = Number(month);
  const y = Number(year);
  if (!m || !y || y < 1900) return 0;
  const daysInMonth = new Date(y, m, 0).getDate();
  let workingDays = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    const dow = new Date(y, m - 1, day).getDay();
    if (dow !== 0 && dow !== 6) workingDays++;
  }
  return workingDays;
}
