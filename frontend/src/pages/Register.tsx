import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, User, Mail, Key, Shield, Briefcase } from 'lucide-react';
import { registerUser, clearError } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store';

const Register: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'EMPLOYEE' as 'ADMIN' | 'EMPLOYEE',
      department: '',
      designation: ''
    }
  });

  const selectedRole = watch('role');
  const password = watch('password');

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = (data: any) => {
    if (data.role === 'ADMIN') {
      delete data.department;
      delete data.designation;
    }
    dispatch(registerUser(data));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-slate-800 p-8 shadow-xl border border-slate-700">
        <div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500 text-white shadow-lg shadow-sky-500/20">
            <UserPlus className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-white">
            Create Account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-400">
            Join the Employee Task Management System
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Full Name</label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="text"
                {...register('fullName', { required: 'Full name is required' })}
                className="block w-full rounded-lg border border-slate-600 bg-slate-700 py-2 pl-10 pr-3 text-white placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 sm:text-sm focus:outline-none"
                placeholder="John Doe"
              />
            </div>
            {errors.fullName && <p className="mt-1 text-xs text-rose-500">{errors.fullName.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Email Address</label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="email"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Invalid email address'
                  }
                })}
                className="block w-full rounded-lg border border-slate-600 bg-slate-700 py-2 pl-10 pr-3 text-white placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 sm:text-sm focus:outline-none"
                placeholder="john@company.com"
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Role</label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Shield className="h-5 w-5 text-slate-500" />
              </div>
              <select
                {...register('role')}
                className="block w-full rounded-lg border border-slate-600 bg-slate-700 py-2 pl-10 pr-3 text-white placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 sm:text-sm focus:outline-none appearance-none"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
          </div>

          {/* Conditional Employee fields */}
          {selectedRole === 'EMPLOYEE' && (
            <div className="grid grid-cols-2 gap-4 border border-slate-700 rounded-lg p-3 bg-slate-750">
              <div>
                <label className="block text-xs font-medium text-slate-300">Department</label>
                <input
                  type="text"
                  {...register('department', { required: 'Department is required for Employees' })}
                  className="mt-1 block w-full rounded-lg border border-slate-600 bg-slate-700 py-1.5 px-3 text-white text-sm focus:border-sky-500 focus:outline-none"
                  placeholder="e.g. Sales"
                />
                {errors.department && <p className="mt-0.5 text-[10px] text-rose-500">{errors.department.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Designation</label>
                <input
                  type="text"
                  {...register('designation', { required: 'Designation is required for Employees' })}
                  className="mt-1 block w-full rounded-lg border border-slate-600 bg-slate-700 py-1.5 px-3 text-white text-sm focus:border-sky-500 focus:outline-none"
                  placeholder="e.g. Executive"
                />
                {errors.designation && <p className="mt-0.5 text-[10px] text-rose-500">{errors.designation.message}</p>}
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Password</label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Key className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="password"
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                  validate: {
                    hasUpper: v => /[A-Z]/.test(v) || 'Must contain at least 1 uppercase letter',
                    hasLower: v => /[a-z]/.test(v) || 'Must contain at least 1 lowercase letter',
                    hasNum: v => /\d/.test(v) || 'Must contain at least 1 number'
                  }
                })}
                className="block w-full rounded-lg border border-slate-600 bg-slate-700 py-2 pl-10 pr-3 text-white placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 sm:text-sm focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Confirm Password</label>
            <div className="relative mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Key className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="password"
                {...register('confirmPassword', { 
                  required: 'Please confirm your password',
                  validate: v => v === password || 'Passwords do not match'
                })}
                className="block w-full rounded-lg border border-slate-600 bg-slate-700 py-2 pl-10 pr-3 text-white placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 sm:text-sm focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword.message}</p>}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 transition-colors shadow-lg shadow-sky-500/20"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </div>
        </form>

        <div className="text-center text-sm text-slate-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-sky-400 hover:text-sky-300">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
