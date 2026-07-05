import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  Users, 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { fetchDashboardStats } from '../store/slices/dashboardSlice';
import { RootState, AppDispatch } from '../store';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { stats, recentTasks, loading } = useSelector((state: RootState) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (loading && !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  // Priority styling
  const priorityStyles = {
    LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    HIGH: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  // Status styling
  const statusStyles = {
    PENDING: 'bg-slate-100 text-slate-700',
    IN_PROGRESS: 'bg-sky-500 text-white',
    COMPLETED: 'bg-emerald-500 text-white',
  };

  const isAdmin = user?.role === 'ADMIN';

  // Stats Card Layout
  const cards = [
    ...(isAdmin ? [{
      title: 'Total Employees',
      value: stats?.totalEmployees || 0,
      icon: Users,
      color: 'bg-blue-500',
      link: '/employees'
    }] : []),
    {
      title: isAdmin ? 'Total Tasks' : 'My Tasks',
      value: stats?.totalTasks || 0,
      icon: CheckSquare,
      color: 'bg-indigo-500',
      link: isAdmin ? '/tasks' : '/my-tasks'
    },
    {
      title: 'Completed Tasks',
      value: stats?.completedTasks || 0,
      icon: CheckSquare,
      color: 'bg-emerald-500',
      link: isAdmin ? '/tasks?status=COMPLETED' : '/my-tasks?status=COMPLETED'
    },
    {
      title: 'Pending Tasks',
      value: stats?.pendingTasks || 0,
      icon: Clock,
      color: 'bg-amber-500',
      link: isAdmin ? '/tasks?status=PENDING' : '/my-tasks?status=PENDING'
    },
    {
      title: 'Overdue Tasks',
      value: stats?.overdueTasks || 0,
      icon: AlertCircle,
      color: 'bg-rose-500',
      link: isAdmin ? '/tasks?overdue=true' : '/my-tasks?overdue=true'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Hello, {user?.fullName}. Here is a summary of your workspace activities today.
        </p>
      </div>

      {/* Stats Cards grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link 
              key={idx} 
              to={card.link}
              className="flex items-center justify-between rounded-xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div>
                <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{card.title}</p>
                <p className="mt-2 text-3xl font-bold text-slate-800">{card.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${card.color} shadow-lg shadow-sky-500/10`}>
                <Icon className="h-6 w-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Subsections: Recent Tasks and Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Tasks List */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h3 className="font-bold text-slate-800 text-lg">Recent Assigned Tasks</h3>
            <Link 
              to={isAdmin ? '/tasks' : '/my-tasks'} 
              className="flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700"
            >
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {recentTasks.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">No tasks assigned recently.</p>
            ) : (
              recentTasks.map((task) => (
                <div 
                  key={task.id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-100 p-4 hover:border-slate-200 transition-colors md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <Link 
                      to={isAdmin ? `/tasks` : `/my-tasks/${task.id}`}
                      className="font-semibold text-slate-800 hover:text-sky-600 hover:underline"
                    >
                      {task.title}
                    </Link>
                    <p className="text-xs text-slate-400 mt-1 truncate max-w-md">
                      {task.description}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-2 font-medium">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                      {isAdmin && task.assignedEmployee && ` • Assigned to: ${task.assignedEmployee.name}`}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 self-start md:self-center">
                    <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wider ${priorityStyles[task.priority as 'LOW' | 'MEDIUM' | 'HIGH']}`}>
                      {task.priority}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${statusStyles[task.status as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED']}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Action Panel */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-lg border-b border-slate-100 pb-4 mb-4">Quick Operations</h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              {isAdmin 
                ? 'As an Administrator, you can provision employee user accounts, construct and delegate system tasks, review project statistics, and download customized reports.' 
                : 'As an Employee, you can check tasks allocated to you, update task development statuses, and receive instant alert notifications when assignments are near deadlines.'
              }
            </p>
          </div>

          <div className="space-y-3">
            {isAdmin ? (
              <>
                <Link
                  to="/tasks?action=new"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/10"
                >
                  <Plus className="h-4 w-4" />
                  <span>Assign New Task</span>
                </Link>
                <Link
                  to="/employees?action=new"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Register Employee</span>
                </Link>
              </>
            ) : (
              <Link
                to="/my-tasks"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/10"
              >
                <span>Go to My Tasks</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
