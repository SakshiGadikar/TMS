import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { 
  BarChart3, 
  Download, 
  FileSpreadsheet, 
  FileText,
  Clock,
  CheckCircle,
  Users
} from 'lucide-react';
import API from '../api';

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'completed' | 'pending' | 'employee-wise'>('completed');
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch report data on tab change
  const fetchReportData = async (tab: typeof activeTab) => {
    setLoading(true);
    try {
      const response = await API.get(`/reports/${tab}`);
      setReportData(response.data.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch report summary');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData(activeTab);
  }, [activeTab]);

  // Secure Blob File Downloader
  const handleDownload = async (format: 'csv' | 'excel') => {
    const loader = toast.loading(`Generating report in ${format.toUpperCase()}...`);
    try {
      const response = await API.get(`/reports/${activeTab}`, {
        params: { format },
        responseType: 'blob'
      });
      
      const fileExt = format === 'csv' ? 'csv' : 'xlsx';
      const fileName = `${activeTab.replace('-', '_')}_report_${Date.now()}.${fileExt}`;
      
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
      toast.success('Report downloaded successfully', { id: loader });
    } catch (error: any) {
      toast.error('Failed to download report', { id: loader });
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">Analytical Reports</h1>
          <p className="mt-1 text-sm text-slate-500">Query and export tasks completions, pending lists, and employee-wise metrics.</p>
        </div>
        
        {/* Export buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDownload('csv')}
            disabled={loading || reportData.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <FileText className="h-4 w-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleDownload('excel')}
            disabled={loading || reportData.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-md disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-100" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('completed')}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all
              ${activeTab === 'completed' 
                ? 'border-sky-500 text-sky-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-300'
              }
            `}
          >
            <span className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Completed Tasks</span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all
              ${activeTab === 'pending' 
                ? 'border-sky-500 text-sky-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-300'
              }
            `}
          >
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Pending & Progress</span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab('employee-wise')}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all
              ${activeTab === 'employee-wise' 
                ? 'border-sky-500 text-sky-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-300'
              }
            `}
          >
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Employee Metrics</span>
            </span>
          </button>
        </nav>
      </div>

      {/* Dynamic Summary Preview Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            </div>
          ) : reportData.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-400">
              No data available for this report criteria.
            </div>
          ) : activeTab === 'employee-wise' ? (
            /* Employee-wise table */
            <table className="w-full border-collapse text-left text-sm text-slate-500">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4 text-center">Total Assigned</th>
                  <th className="px-6 py-4 text-center">Pending</th>
                  <th className="px-6 py-4 text-center">In Progress</th>
                  <th className="px-6 py-4 text-center">Completed</th>
                  <th className="px-6 py-4 text-center">Overdue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 border-t border-slate-100">
                {reportData.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div>
                        <p>{r.name}</p>
                        <p className="text-[10px] text-slate-400 font-normal">{r.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{r.department}</td>
                    <td className="px-6 py-4 text-center font-bold">{r.totalTasks}</td>
                    <td className="px-6 py-4 text-center text-slate-500">{r.pending}</td>
                    <td className="px-6 py-4 text-center text-sky-600">{r.inProgress}</td>
                    <td className="px-6 py-4 text-center text-emerald-600 font-semibold">{r.completed}</td>
                    <td className="px-6 py-4 text-center text-rose-600 font-bold">{r.overdue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            /* Tasks completed/pending table */
            <table className="w-full border-collapse text-left text-sm text-slate-500">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700">
                <tr>
                  <th className="px-6 py-4">Task Name</th>
                  <th className="px-6 py-4">Assignee</th>
                  <th className="px-6 py-4">Priority</th>
                  {activeTab === 'pending' && <th className="px-6 py-4">Status</th>}
                  <th className="px-6 py-4">Start Date</th>
                  <th className="px-6 py-4">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 border-t border-slate-100">
                {reportData.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      <div>
                        <p>{t.title}</p>
                        <p className="text-[10px] text-slate-400 font-normal truncate max-w-xs">{t.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {t.assignedEmployee ? (
                        <div>
                          <p className="font-semibold text-slate-700">{t.assignedEmployee.name}</p>
                          <p className="text-[10px] text-slate-400">{t.assignedEmployee.department}</p>
                        </div>
                      ) : (
                        <span className="text-rose-500 text-xs">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-650">
                        {t.priority}
                      </span>
                    </td>
                    {activeTab === 'pending' && (
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 border border-sky-100">
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                    )}
                    <td className="px-6 py-4">{new Date(t.startDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{new Date(t.dueDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
