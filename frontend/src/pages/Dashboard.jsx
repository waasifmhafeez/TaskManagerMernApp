import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    assignedTo: ''
  });

  useEffect(() => {
    fetchTasks();
    if (user?.role === 'Admin' || user?.role === 'Manager') {
      fetchUsers();
    }
  }, [user, filters]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getAll(filters);
      if (response.data.success) {
        setTasks(response.data.data.tasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    // For now, we'll get users from tasks
    // In a real app, you'd have a separate users endpoint
    try {
      const allTasksResponse = await tasksAPI.getAll({});
      if (allTasksResponse.data.success) {
        const allTasks = allTasksResponse.data.data.tasks;
        const uniqueUsers = new Map();
        allTasks.forEach(task => {
          if (task.assignedTo) {
            uniqueUsers.set(task.assignedTo._id, task.assignedTo);
          }
        });
        setUsers(Array.from(uniqueUsers.values()));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateTask = async (taskData, files = []) => {
    try {
      const response = await tasksAPI.create(taskData, files);
      if (response.data.success) {
        setShowTaskForm(false);
        fetchTasks();
      }
    } catch (error) {
      console.error('Error creating task:', error);
      alert(error.response?.data?.message || 'Failed to create task');
    }
  };

  const handleUpdateTask = async (taskData, files = []) => {
    try {
      const response = await tasksAPI.update(editingTask._id, taskData, files);
      if (response.data.success) {
        setEditingTask(null);
        setShowTaskForm(false);
        fetchTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      alert(error.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const response = await tasksAPI.delete(taskId);
      if (response.data.success) {
        fetchTasks();
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      alert(error.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      assignedTo: ''
    });
  };

  const canEditTask = (task) => {
    if (user?.role === 'Admin') return true;
    if (user?.role === 'Manager') return true;
    return task.assignedTo?._id === user?._id;
  };

  const canDeleteTask = (task) => {
    if (user?.role === 'Admin') return true;
    if (user?.role === 'Manager') {
      return task.createdBy?._id === user?._id || task.assignedTo?._id === user?._id;
    }
    return task.assignedTo?._id === user?._id;
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Task Management</h1>
          <p className="user-info">
            Welcome, <strong>{user?.name}</strong> ({user?.role})
          </p>
        </div>
        <div className="header-actions">
          {user?.role === 'Admin' && (
            <a href="/admin" className="btn-admin">
              Admin Panel
            </a>
          )}
          <button className="btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Role-based Statistics */}
        {(user?.role === 'Admin' || user?.role === 'Manager') && (
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total Tasks</h3>
              <p className="stat-number">{tasks.length}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number stat-pending">
                {tasks.filter(t => t.status === 'Pending').length}
              </p>
            </div>
            <div className="stat-card">
              <h3>In Progress</h3>
              <p className="stat-number stat-in-progress">
                {tasks.filter(t => t.status === 'In Progress').length}
              </p>
            </div>
            <div className="stat-card">
              <h3>Completed</h3>
              <p className="stat-number stat-completed">
                {tasks.filter(t => t.status === 'Completed').length}
              </p>
            </div>
          </div>
        )}

        {user?.role === 'User' && (
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>My Tasks</h3>
              <p className="stat-number">{tasks.length}</p>
            </div>
            <div className="stat-card">
              <h3>Completed</h3>
              <p className="stat-number stat-completed">
                {tasks.filter(t => t.status === 'Completed').length}
              </p>
            </div>
            <div className="stat-card">
              <h3>In Progress</h3>
              <p className="stat-number stat-in-progress">
                {tasks.filter(t => t.status === 'In Progress').length}
              </p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number stat-pending">
                {tasks.filter(t => t.status === 'Pending').length}
              </p>
            </div>
          </div>
        )}

        <div className="dashboard-actions">
          <button
            className="btn-create"
            onClick={() => {
              setEditingTask(null);
              setShowTaskForm(true);
            }}
          >
            + Create New Task
          </button>

          <div className="filters">
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              name="priority"
              value={filters.priority}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            {(user?.role === 'Admin' || user?.role === 'Manager') && users.length > 0 && (
              <select
                name="assignedTo"
                value={filters.assignedTo}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Users</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            )}

            <button className="btn-clear-filters" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="no-tasks">
            <p>No tasks found. Create your first task!</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                canEdit={canEditTask(task)}
                canDelete={canDeleteTask(task)}
              />
            ))}
          </div>
        )}
      </div>

      {showTaskForm && (
        <TaskForm
          task={editingTask}
          users={users}
          userRole={user?.role}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onCancel={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

