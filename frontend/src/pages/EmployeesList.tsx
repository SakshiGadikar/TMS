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
  UserCheck
} from 'lucide-react';
import { fetchEmployees, deleteEmployee } from '../store/slices/employeeSlice';
import { RootState, AppDispatch } from '../store';

const EmployeesList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { employees, pagination, loading, error } = useSelector((state: RootState) => state.employees);
  const [searchParams, setSearchParams] = useSearchParams();

  // Search, pagination, and sort states from URL params
  const page = parseInt(searchParams.get('page') || '1');
  const search = searchParams.get('search') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    dispatch(fetchEmployees({ page, search, sortBy, sortOrder }));
  }, [dispatch, page, search, sortBy, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ search: searchInput, page: '1', sortBy, sortOrder });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setSearchParams({ search, page: String(newPage), sortBy, sortOrder });
  };

  const handleSort = (field: string) => {
    const nextOrder = sortBy === field && sortOrder === 'desc' ? 'asc' : 'desc';
    setSearchParams({ search, page: String(page), sortBy: field, sortOrder: nextOrder });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete employee "${name}"? This action will permanently remove their user account and associated tasks.`)) {
      dispatch(deleteEmployee(id))
        .unwrap()
        .then(() => {
          toast.success('Employee deleted successfully');
        })
        .catch((err) => {
          toast.error(err || 'Failed to delete employee');
        });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">Employee Directory</h1>
          <p className="mt-1 text-sm text-slate-500">Manage, create, and search employee directory records.</p>
        </div>
        <Link
          to="/employees/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/10 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Employee</span>
        </Link>
      </div>

      {/* Operations Panel */}
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, department, designation..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button type="submit" className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 hover:text-slate-600">
            <Search className="h-4 w-4" />
          </button>
        </form>

        <div className="text-xs text-slate-400 font-semibold uppercase">
          Total Employees: {pagination.total}
        </div>
      </div>

      {/* Table Data */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700">
              <tr>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('name')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Name</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('email')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Email</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('department')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Department</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4">
                  <button onClick={() => handleSort('designation')} className="flex items-center gap-1 hover:text-slate-900 font-semibold uppercase">
                    <span>Designation</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 border-t border-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
                    </div>
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No employees found matching the search criteria.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-50 text-sky-600 font-semibold">
                        {emp.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <span>{emp.name}</span>
                    </td>
                    <td className="px-6 py-4">{emp.email}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                        {emp.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">{emp.designation}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          to={`/employees/${emp.id}/edit`}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-sky-600 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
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

export default EmployeesList;
