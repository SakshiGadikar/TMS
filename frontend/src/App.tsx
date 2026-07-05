import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EmployeesList from './pages/EmployeesList';
import EmployeeForm from './pages/EmployeeForm';
import TaskList from './pages/TaskList';
import TaskForm from './pages/TaskForm';
import MyTasks from './pages/MyTasks';
import TaskDetails from './pages/TaskDetails';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminRoute } from './routes/AdminRoute';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route path="/" element={<Layout />}>
        {/* Redirect root to dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        {/* Shared Protected Routes */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="notifications" element={<Notifications />} />

        {/* Admin Only Routes */}
        <Route path="employees" element={<AdminRoute><EmployeesList /></AdminRoute>} />
        <Route path="employees/new" element={<AdminRoute><EmployeeForm /></AdminRoute>} />
        <Route path="employees/:id/edit" element={<AdminRoute><EmployeeForm /></AdminRoute>} />
        
        <Route path="tasks" element={<AdminRoute><TaskList /></AdminRoute>} />
        <Route path="tasks/new" element={<AdminRoute><TaskForm /></AdminRoute>} />
        <Route path="tasks/:id/edit" element={<AdminRoute><TaskForm /></AdminRoute>} />
        
        <Route path="reports" element={<AdminRoute><Reports /></AdminRoute>} />

        {/* Employee Only Routes */}
        <Route path="my-tasks" element={<ProtectedRoute><MyTasks /></ProtectedRoute>} />
        <Route path="my-tasks/:id" element={<ProtectedRoute><TaskDetails /></ProtectedRoute>} />
      </Route>

      {/* Wildcard Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
