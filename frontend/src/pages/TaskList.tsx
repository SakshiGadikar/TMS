import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown,
  Download,
  Paperclip,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { fetchTasks, deleteTask } from '../store/slices/taskSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { RootState, AppDispatch } from '../store';

const TaskList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, pagination, loading } = useSelector((state: RootState) => state.tasks);
  const { employees } = useSelector((state: RootState) => state.employees);
  const [searchParams, setSearchParams] = useSearchParams();

  // Route URL queries
  const page = parseInt(searchParams.get('page') || '1');
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  const assignedEmployeeId = searchParams.get('assignedEmployeeId') || '';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    // Fetch tasks based on params
    dispatch(fetchTasks({ page, search, status, priority, sortBy, sortOrder, assignedEmployeeId }));
    
    // Fetch employees list for filtering dropdown (admin view needs list)
    dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch, page, search, status, priority, sortBy, sortOrder, assignedEmployeeId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ search: searchInput, page: '1', status, priority, sortBy, sortOrder, assignedEmployeeId });
  };

  const handleFilterChange = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  const handleSort = (field: string) => {
    const nextOrder = sortBy === field && sortOrder === 'desc' ? 'asc' : 'desc';
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('sortBy', field);
    nextParams.set('sortOrder', nextOrder);
    setSearchParams(nextParams);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(newPage));
    setSearchParams(nextParams);
  };

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete task "${title}"?`)) {
      dispatch(deleteTask(id))
        .unwrap()
        .then(() => {
          toast.success('Task deleted successfully');
        })
        .catch((err) => {
          toast.error(err || 'Failed to delete task');
        });
    }
  };

  // Color mappings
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
      {/* Head section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">Task Delegation</h1>
          <p className="mt-1 text-sm text-slate-500">Create, delegate, and review tasks assigned to employees.</p>
        </div>
        <Link
          to="/tasks/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/10 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Assign Task</span>
        </Link>
      </div>

      {/* Query Search / Filter options */}
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 flex flex-col gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-md">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks by title or description..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button type="submit" className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 hover:text-slate-600">
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Filters */}
        <div className="grid gap-3 sm:grid-cols-3">
          {/* Status Dropdown */}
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

          {/* Priority Dropdown */}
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

          {/* Employee Dropdown */}
          <select
            value={assignedEmployeeId}
            onChange={(e) => handleFilterChange('assignedEmployeeId', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-sm text-slate-700 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Employees</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.department})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700">
              <tr>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('title')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Task Title</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">Assignee</th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('priority')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Priority</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('status')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Status</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('dueDate')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Due Date</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4 text-center">Attachment</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 border-t border-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
                    </div>
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No tasks found matching criteria.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const isOverdue = task.status !== 'COMPLETED' && new Date(task.dueDate) < new Date();
                  return (
                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <div>
                          <p className="font-semibold text-slate-800">{task.title}</p>
                          <p className="text-xs text-slate-400 mt-1 truncate max-w-xs">{task.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {task.assignedEmployee ? (
                          <div>
                            <p className="font-medium text-slate-800">{task.assignedEmployee.name}</p>
                            <p className="text-[10px] text-slate-400">{task.assignedEmployee.department} | {task.assignedEmployee.designation}</p>
                          </div>
                        ) : (
                          <span className="text-rose-500 font-semibold text-xs">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${priorityStyles[task.priority as 'LOW' | 'MEDIUM' | 'HIGH']}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyles[task.status as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED']}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                          {isOverdue && (
                            <span className="inline-flex items-center text-[10px] font-bold text-rose-600 bg-rose-50 px-1 py-0.5 rounded border border-rose-100" title="Overdue">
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
                            title={task.attachmentOriginalName || 'Download Attachment'}
                          >
                            <Paperclip className="h-3.5 w-3.5 text-slate-500" />
                            <span>Download</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-300">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {task.status !== 'COMPLETED' ? (
                            <Link
                              to={`/tasks/${task.id}/edit`}
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-sky-600 transition-colors"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                          ) : (
                            <span className="text-[10px] font-semibold uppercase text-emerald-500 bg-emerald-50 rounded px-1.5 py-0.5 border border-emerald-100">
                              Archived
                            </span>
                          )}
                          <button
                            onClick={() => handleDelete(task.id, task.title)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">
            <div className="text-xs text-slate-400">
              Showing page {page} of {pagination.totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === pagination.totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
