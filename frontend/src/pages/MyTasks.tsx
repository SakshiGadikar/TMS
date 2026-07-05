import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  ClipboardList, 
  Search, 
  Eye, 
  Paperclip,
  ArrowUpDown,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { fetchTasks } from '../store/slices/taskSlice';
import { RootState, AppDispatch } from '../store';

const MyTasks: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, loading } = useSelector((state: RootState) => state.tasks);
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    dispatch(fetchTasks({ status, priority, search }));
  }, [dispatch, status, priority, search]);

  const handleFilterChange = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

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

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">My Allocated Tasks</h1>
        <p className="mt-1 text-sm text-slate-500">Track and update the progress of tasks delegated to you.</p>
      </div>

      {/* Filter panel */}
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Search by title..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm text-slate-700 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          {/* Priority filter */}
          <select
            value={priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm text-slate-700 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      {/* Task table grid */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700">
              <tr>
                <th className="px-6 py-4">Task Details</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4 text-center">Attachment</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 border-t border-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
                    </div>
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    You have no tasks assigned in this status or category.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const isOverdue = task.status !== 'COMPLETED' && new Date(task.dueDate) < new Date();
                  return (
                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <div>
                          <p className="font-semibold text-slate-850">{task.title}</p>
                          <p className="text-xs text-slate-400 mt-1 truncate max-w-sm">{task.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${priorityStyles[task.priority]}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyles[task.status]}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                          {isOverdue && (
                            <span className="inline-flex items-center text-[10px] font-bold text-rose-600 bg-rose-50 px-1 py-0.5 rounded border border-rose-100">
                              Overdue
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {task.attachmentUrl ? (
                          <a
                            href={`${API_HOST}/${task.attachmentUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                            title={task.attachmentOriginalName || 'Attachment'}
                          >
                            <Paperclip className="h-3.5 w-3.5 text-slate-500" />
                            <span>Download</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-300">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/my-tasks/${task.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 hover:border-sky-200 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Update Status</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyTasks;
