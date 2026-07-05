import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { 
  Bell, 
  CheckCheck, 
  Clock, 
  AlertTriangle,
  Info,
  CheckCircle,
  FileCheck2
} from 'lucide-react';
import { fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../store/slices/notificationSlice';
import { RootState, AppDispatch } from '../store';

const Notifications: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, loading } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAsRead = (id: string, isRead: boolean) => {
    if (isRead) return;
    dispatch(markNotificationAsRead(id))
      .unwrap()
      .then(() => {
        toast.success('Notification marked as read');
      })
      .catch((err) => {
        toast.error(err || 'Failed to update notification');
      });
  };

  const handleMarkAllAsRead = () => {
    if (notifications.filter(n => !n.isRead).length === 0) {
      toast.success('All notifications are already read');
      return;
    }
    dispatch(markAllNotificationsAsRead())
      .unwrap()
      .then(() => {
        toast.success('All notifications marked as read');
      })
      .catch((err) => {
        toast.error(err || 'Failed to update notifications');
      });
  };

  // Helper icons for notification types
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'TASK_ASSIGNED':
        return <Bell className="h-5 w-5 text-sky-500" />;
      case 'TASK_COMPLETED':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'TASK_DUE_REMINDER':
        return <AlertTriangle className="h-5 w-5 text-rose-500" />;
      case 'SYSTEM_SEEDED':
        return <FileCheck2 className="h-5 w-5 text-indigo-500" />;
      default:
        return <Info className="h-5 w-5 text-slate-500" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">System Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">System generated alerts for task allocations, progression, and deadlines.</p>
        </div>
        
        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm self-start sm:self-auto"
          >
            <CheckCheck className="h-4 w-4 text-slate-500" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      {/* Inbox Grid list */}
      <div className="rounded-xl bg-white shadow-sm border border-slate-100 divide-y divide-slate-100 overflow-hidden">
        {loading && notifications.length === 0 ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 px-4 space-y-3">
            <Bell className="h-10 w-10 text-slate-300" />
            <h3 className="font-bold text-slate-800 text-sm">Inbox Empty</h3>
            <p className="text-xs text-slate-400 max-w-xs leading-normal">
              You have no notifications right now. System notifications will show up here.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleMarkAsRead(notification.id, notification.isRead)}
              className={`flex items-start gap-4 p-5 transition-colors cursor-pointer
                ${notification.isRead 
                  ? 'hover:bg-slate-50/50' 
                  : 'bg-sky-50/20 hover:bg-sky-50/40 border-l-2 border-sky-500'
                }
              `}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 border border-slate-100">
                {getNotificationIcon(notification.type)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-800">{notification.title}</h4>
                  <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                    <Clock className="h-3 w-3" />
                    {new Date(notification.createdAt).toLocaleDateString()} at {new Date(notification.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {notification.message}
                </p>
                {!notification.isRead && (
                  <span className="inline-block text-[10px] text-sky-600 font-bold bg-sky-50 rounded px-1.5 py-0.5 border border-sky-100 mt-2">
                    Click to mark read
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
