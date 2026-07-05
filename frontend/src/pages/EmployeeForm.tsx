import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, UserPlus, FileEdit } from 'lucide-react';
import { createEmployee, fetchEmployeeById, updateEmployee, clearEmployeeDetails } from '../store/slices/employeeSlice';
import { RootState, AppDispatch } from '../store';

const EmployeeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { employee, loading, error } = useSelector((state: RootState) => state.employees);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      email: '',
      department: '',
      designation: '',
      password: ''
    }
  });

  // Fetch employee if edit mode
  useEffect(() => {
    if (isEditMode && id) {
      dispatch(fetchEmployeeById(id));
    }
    return () => {
      dispatch(clearEmployeeDetails());
    };
  }, [dispatch, id, isEditMode]);

  // Set form values on load
  useEffect(() => {
    if (isEditMode && employee) {
      reset({
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        password: '' // empty password during edit
      });
    } else if (!isEditMode) {
      reset({
        name: '',
        email: '',
        department: '',
        designation: '',
        password: 'Employee@123' // default password suggestion
      });
    }
  }, [employee, isEditMode, reset]);

  // Handle server errors
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const onSubmit = (data: any) => {
    if (isEditMode && id) {
      // Omit password during updates
      const { password, ...updateData } = data;
      dispatch(updateEmployee({ id, data: updateData }))
        .unwrap()
        .then(() => {
          toast.success('Employee updated successfully');
          navigate('/employees');
        })
        .catch((err) => {
          toast.error(err || 'Failed to update employee');
        });
    } else {
      dispatch(createEmployee(data))
        .unwrap()
        .then(() => {
          toast.success('Employee registered successfully');
          navigate('/employees');
        })
        .catch((err) => {
          toast.error(err || 'Failed to register employee');
        });
    }
  };

  if (isEditMode && loading && !employee) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back navigation */}
      <div className="flex items-center gap-4">
        <Link
          to="/employees"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors"
          title="Back to Directory"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
            {isEditMode ? 'Edit Employee Details' : 'Register New Employee'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEditMode ? 'Update credentials and role details.' : 'Generate a user login and employee profile record.'}
          </p>
        </div>
      </div>

      {/* Main card */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="John Doe"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>

            {/* Email Address */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Invalid email address'
                  }
                })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="john.doe@company.com"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-slate-700">Department</label>
              <input
                type="text"
                {...register('department', { required: 'Department is required' })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="e.g. Engineering"
              />
              {errors.department && <p className="mt-1 text-xs text-rose-500">{errors.department.message}</p>}
            </div>

            {/* Designation */}
            <div>
              <label className="block text-sm font-semibold text-slate-700">Designation</label>
              <input
                type="text"
                {...register('designation', { required: 'Designation is required' })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="e.g. Software Engineer"
              />
              {errors.designation && <p className="mt-1 text-xs text-rose-500">{errors.designation.message}</p>}
            </div>

            {/* Password (Only creation mode) */}
            {!isEditMode && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700">Login Password</label>
                <input
                  type="text"
                  {...register('password', { 
                    required: 'Initial password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' }
                  })}
                  className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:text-sm font-mono"
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Password suggestion loaded. Employees must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number.
                </p>
                {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6 mt-6">
            <Link
              to="/employees"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 transition-colors shadow-lg shadow-sky-500/10"
            >
              {isEditMode ? <FileEdit className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              <span>{isEditMode ? 'Update Employee' : 'Create Employee'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
