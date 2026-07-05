import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, PlusCircle, Pencil, Paperclip } from 'lucide-react';
import { createTask, fetchTaskById, updateTask, clearTaskDetails } from '../store/slices/taskSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { RootState, AppDispatch } from '../store';

const TaskForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { task, loading, error } = useSelector((state: RootState) => state.tasks);
  const { employees } = useSelector((state: RootState) => state.employees);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      status: 'PENDING',
      startDate: '',
      dueDate: '',
      assignedEmployeeId: ''
    }
  });

  const startDate = watch('startDate');

  // Fetch task if editing, and fetch employee directory list
  useEffect(() => {
    dispatch(fetchEmployees({ limit: 100 }));
    if (isEditMode && id) {
      dispatch(fetchTaskById(id));
    }
    return () => {
      dispatch(clearTaskDetails());
    };
  }, [dispatch, id, isEditMode]);

  // Set form inputs
  useEffect(() => {
    if (isEditMode && task) {
      reset({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        startDate: new Date(task.startDate).toISOString().split('T')[0],
        dueDate: new Date(task.dueDate).toISOString().split('T')[0],
        assignedEmployeeId: task.assignedEmployeeId
      });
    } else if (!isEditMode) {
      reset({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'PENDING',
        startDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +3 days default
        assignedEmployeeId: ''
      });
    }
  }, [task, isEditMode, reset]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Limit 5 MB
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size cannot exceed 5 MB');
        e.target.value = '';
        return;
      }

      // Valid types
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid format. Only PDF, PNG, JPG, and JPEG are allowed');
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
    }
  };

  const onSubmit = (data: any) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('priority', data.priority);
    formData.append('status', data.status);
    formData.append('startDate', data.startDate);
    formData.append('dueDate', data.dueDate);
    formData.append('assignedEmployeeId', data.assignedEmployeeId);

    if (selectedFile) {
      formData.append('attachment', selectedFile);
    }

    if (isEditMode && id) {
      dispatch(updateTask({ id, formData }))
        .unwrap()
        .then(() => {
          toast.success('Task updated successfully');
          navigate('/tasks');
        })
        .catch((err) => {
          toast.error(err || 'Failed to update task');
        });
    } else {
      dispatch(createTask(formData))
        .unwrap()
        .then(() => {
          toast.success('Task delegated successfully');
          navigate('/tasks');
        })
        .catch((err) => {
          toast.error(err || 'Failed to delegate task');
        });
    }
  };

  if (isEditMode && loading && !task) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back button link */}
      <div className="flex items-center gap-4">
        <Link
          to="/tasks"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors"
          title="Back to Tasks"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
            {isEditMode ? 'Modify Task Details' : 'Assign New Task'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEditMode ? 'Edit task status, deadlines, and description.' : 'Create and assign a task to an employee.'}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-700">Task Title</label>
              <input
                type="text"
                {...register('title', { required: 'Task title is required' })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="Database replication config"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700">Description</label>
              <textarea
                rows={4}
                {...register('description', { required: 'Task description is required' })}
                className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                placeholder="Outline details, objectives, and prerequisites..."
              />
              {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Priority */}
              <div>
                <label className="block text-sm font-semibold text-slate-700">Priority Level</label>
                <select
                  {...register('priority')}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-slate-700">Task Status</label>
                <select
                  {...register('status')}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700">Start Date</label>
                <input
                  type="date"
                  {...register('startDate', { required: 'Start date is required' })}
                  className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
                {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate.message}</p>}
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700">Due Date</label>
                <input
                  type="date"
                  {...register('dueDate', { 
                    required: 'Due date is required',
                    validate: (value) => {
                      if (!startDate) return true;
                      return new Date(value) >= new Date(startDate) || 'Due date cannot be earlier than start date';
                    }
                  })}
                  className="mt-1 block w-full rounded-lg border border-slate-200 py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
                {errors.dueDate && <p className="mt-1 text-xs text-rose-500">{errors.dueDate.message}</p>}
              </div>

              {/* Assigned Employee */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700">Assign To Employee</label>
                <select
                  {...register('assignedEmployeeId', { required: 'Please select an employee' })}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2.5 px-3 text-slate-800 focus:border-sky-500 focus:outline-none sm:text-sm"
                >
                  <option value="">Choose employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.department} - {emp.designation})
                    </option>
                  ))}
                </select>
                {errors.assignedEmployeeId && <p className="mt-1 text-xs text-rose-500">{errors.assignedEmployeeId.message}</p>}
              </div>

              {/* Attachment */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700">
                  File Attachment <span className="text-xs font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="relative mt-1 flex items-center justify-center rounded-lg border border-dashed border-slate-300 px-6 py-4 hover:border-slate-400 transition-colors">
                  <div className="space-y-1 text-center">
                    <Paperclip className="mx-auto h-8 w-8 text-slate-400" />
                    <div className="flex text-sm text-slate-600">
                      <label className="relative cursor-pointer rounded-md bg-white font-semibold text-sky-600 focus-within:outline-none hover:text-sky-500">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          className="sr-only"
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-slate-400">PDF, PNG, JPG, or JPEG up to 5 MB</p>
                    {selectedFile && (
                      <p className="text-xs text-emerald-600 font-semibold mt-2">
                        Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </p>
                    )}
                    {isEditMode && task?.attachmentOriginalName && !selectedFile && (
                      <p className="text-xs text-slate-400 mt-2">
                        Current: {task.attachmentOriginalName}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6 mt-6">
            <Link
              to="/tasks"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 transition-colors shadow-lg shadow-sky-500/10"
            >
              {isEditMode ? <Pencil className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
              <span>{isEditMode ? 'Update Task' : 'Delegate Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
