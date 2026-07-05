import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  Paperclip, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  User, 
  Save,
  CheckCircle
} from 'lucide-react';
import { fetchTaskById, updateTaskStatus, clearTaskDetails } from '../store/slices/taskSlice';
import { RootState, AppDispatch } from '../store';

const TaskDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { task, loading, error } = useSelector((state: RootState) => state.tasks);

  useEffect(() => {
    if (id) {
      dispatch(fetchTaskById(id));
    }
    return () => {
      dispatch(clearTaskDetails());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleStatusChange = (newStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    if (!id) return;
    dispatch(updateTaskStatus({ id, status: newStatus }))
      .unwrap()
      .then(() => {
        toast.success(`Task status updated to "${newStatus.replace('_', ' ')}"`);
        if (newStatus === 'COMPLETED') {
          navigate('/my-tasks');
        }
      })
      .catch((err) => {
        toast.error(err || 'Failed to update status');
      });
  };

  if (loading && !task) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12 rounded-xl bg-white border border-slate-100 shadow-sm space-y-4">
        <AlertCircle className="h-12 w-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Task Not Found</h3>
        <p className="text-sm text-slate-400">The task you are looking for may have been deleted or reassigned.</p>
        <Link to="/my-tasks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Tasks</span>
        </Link>
      </div>
    );
  }

  const priorityStyles = {
    LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    HIGH: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const statusStyles = {
    PENDING: 'bg-slate-100 text-slate-700 border-slate-200',
    IN_PROGRESS: 'bg-sky-50 text-sky-700 border-sky-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const API_HOST = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '');
  const isOverdue = task.status !== 'COMPLETED' && new Date(task.dueDate) < new Date();
  const isCompleted = task.status === 'COMPLETED';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <div className="flex items-center gap-4">
        <Link
          to="/my-tasks"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors"
          title="Back to My Tasks"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">Task Specification</h1>
          <p className="mt-1 text-sm text-slate-500">Task details and progress logs.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details Panel */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 md:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${priorityStyles[task.priority]}`}>
                {task.priority} Priority
              </span>
              <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyles[task.status]}`}>
                {task.status.replace('_', ' ')}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-800">{task.title}</h2>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
            <p className="text-slate-650 text-sm leading-relaxed whitespace-pre-line bg-slate-50/50 rounded-lg p-4 border border-slate-100">
              {task.description}
            </p>
          </div>

          {/* Attachment row */}
          {task.attachmentUrl && (
            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Attachment File</h4>
              <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3 bg-slate-50/30">
                <div className="flex items-center gap-3">
                  <Paperclip className="h-5 w-5 text-slate-400" />
                  <div className="overflow-hidden">
                    <p className="truncate text-xs font-semibold text-slate-700">{task.attachmentOriginalName}</p>
                    <p className="text-[10px] text-slate-400">{task.attachmentMimeType}</p>
                  </div>
                </div>
                <a
                  href={`${API_HOST}/${task.attachmentUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/10"
                >
                  Download
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Status controls */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3">Metadata</h3>
            
            {/* Creator */}
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Assigned By</p>
                <p className="text-xs font-bold text-slate-700">{task.createdBy?.fullName || 'Administrator'}</p>
              </div>
            </div>

            {/* Start Date */}
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Start Date</p>
                <p className="text-xs font-bold text-slate-700">{new Date(task.startDate).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Due Date */}
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase font-bold">Due Date</p>
                <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                  {isOverdue && (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1 py-0.5 rounded border border-rose-100">
                      Overdue
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Status actions card */}
          <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3">Update Status</h3>
            {isCompleted ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-4 space-y-2 text-center">
                <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto animate-bounce" />
                <p className="text-xs font-bold uppercase">Task Completed</p>
                <p className="text-[10px] text-emerald-600 leading-normal">
                  This task was marked completed and is locked from editing. Great job!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  Progress status changes instantly notify administrators.
                </p>
                
                {/* Pending option */}
                <button
                  onClick={() => handleStatusChange('PENDING')}
                  disabled={task.status === 'PENDING'}
                  className={`flex w-full items-center justify-between rounded-lg px-4 py-2.5 text-xs font-semibold transition-all border
                    ${task.status === 'PENDING'
                      ? 'bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-350 shadow-sm'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>Pending</span>
                  </div>
                  {task.status === 'PENDING' && <CheckCircle2 className="h-4 w-4 text-slate-500" />}
                </button>

                {/* In Progress option */}
                <button
                  onClick={() => handleStatusChange('IN_PROGRESS')}
                  disabled={task.status === 'IN_PROGRESS'}
                  className={`flex w-full items-center justify-between rounded-lg px-4 py-2.5 text-xs font-semibold transition-all border
                    ${task.status === 'IN_PROGRESS'
                      ? 'bg-sky-50 text-sky-700 border-sky-200 cursor-not-allowed'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-350 shadow-sm'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-sky-500 animate-spin" />
                    <span>In Progress</span>
                  </div>
                  {task.status === 'IN_PROGRESS' && <CheckCircle2 className="h-4 w-4 text-sky-600" />}
                </button>

                {/* Completed option */}
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you have fully completed this task? This will lock editing permanently.')) {
                      handleStatusChange('COMPLETED');
                    }
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-4 py-2.5 text-xs font-semibold transition-all border bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-500 hover:border-emerald-600 shadow-md shadow-emerald-500/10"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                    <span>Mark Complete</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
