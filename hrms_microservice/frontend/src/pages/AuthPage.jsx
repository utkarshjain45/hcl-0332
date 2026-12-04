import { useState } from 'react';
import { ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { hrmsApi } from '../api/hrmsApi';
import { appConfig } from '../config/appConfig';
import { Button, Input, Select } from '../components/ui';

export default function AuthPage() {
  const { login } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ id: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    empId: '',
    emp_name: '',
    stack: '',
    designation: appConfig.roles[0] || 'USER',
    email: '',
    password: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.id || !loginForm.password) {
      toast.error('Please enter both Employee ID and Password.');
      return;
    }
    setLoading(true);
    try {
      const session = await login(loginForm.id, loginForm.password);
      toast.success(`Welcome back, ${session.emp_name}`);
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!registerForm.empId || !registerForm.emp_name || !registerForm.password) {
      toast.error('Employee ID, Name, and Password are required.');
      return;
    }
    setLoading(true);
    try {
      const res = await hrmsApi.register({
        ...registerForm,
        empId: Number(registerForm.empId),
      });
      toast.success(typeof res === 'string' ? res : 'Employee registered successfully!');
      setLoginForm({ id: registerForm.empId, password: registerForm.password });
      setMode('login');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-12 bg-ivory rounded-3xl border border-stone shadow-xl overflow-hidden">
        {/* Botanical Sage Left Panel */}
        <div className="md:col-span-5 bg-sage text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-white/8 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/5 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative space-y-5">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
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
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/70 font-semibold">
                {appConfig.appName}
              </p>
              <h1 className="font-display text-3xl font-medium tracking-tight mt-2 leading-snug">
                Calm, connected workforce operations.
              </h1>
            </div>
            <p className="text-xs text-white/80 leading-relaxed">
              Manage your team directory, daily attendance check-ins, and attendance-driven
              payroll from one unified workspace.
            </p>
          </div>

          <div className="relative pt-8 mt-8 border-t border-white/15 text-[11px] text-white/75 space-y-1">
            <p className="font-semibold text-white">Session Policy</p>
            <p>Your session stays active only while this browser tab remains open.</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="inline-flex p-1 bg-sand rounded-xl mb-7 self-start border border-stone/70">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login' ? 'bg-ivory text-espresso shadow-xs' : 'text-moss hover:text-espresso'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-ivory text-espresso shadow-xs'
                  : 'text-moss hover:text-espresso'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="mb-2">
                <h2 className="font-display text-2xl font-medium text-espresso">
                  Welcome back
                </h2>
                <p className="text-xs text-moss mt-1">
                  Sign in with your Employee ID and password.
                </p>
              </div>

              <Input
                label="Employee ID"
                type="number"
                required
                placeholder="e.g. 207"
                value={loginForm.id}
                onChange={(e) => setLoginForm({ ...loginForm, id: e.target.value })}
              />

              <Input
                label="Password"
                type="password"
                required
                placeholder="Enter your password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />

              <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="mb-1">
                <h2 className="font-display text-2xl font-medium text-espresso">
                  Create account
                </h2>
                <p className="text-xs text-moss mt-1">
                  Register a new employee in the directory.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Employee ID *"
                  type="number"
                  required
                  placeholder="208"
                  value={registerForm.empId}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, empId: e.target.value })
                  }
                />
                <Select
                  label="Designation"
                  value={registerForm.designation}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, designation: e.target.value })
                  }
                >
                  {appConfig.roles.map((role) => (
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
                  placeholder="Aarav Mehta"
                  value={registerForm.emp_name}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, emp_name: e.target.value })
                  }
                />
                <Input
                  label="Tech Stack"
                  type="text"
                  placeholder="Java · Spring"
                  value={registerForm.stack}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, stack: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Email"
                  type="email"
                  placeholder="name@company.com"
                  value={registerForm.email}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, email: e.target.value })
                  }
                />
                <Input
                  label="Password *"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={registerForm.password}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, password: e.target.value })
                  }
                />
              </div>

              <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
                {loading ? 'Creating account...' : 'Create Employee Account'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
