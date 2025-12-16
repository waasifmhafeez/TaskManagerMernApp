import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import { 
  fetchTasks, 
  createTask, 
  updateTask, 
  deleteTask,
  setFilters,
  clearFilters 
} from '../store/slices/tasksSlice';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { tasks, loading, filters } = useAppSelector((state) => state.tasks);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    dispatch(fetchTasks(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    // Extract unique users from tasks for assignment dropdown
    if (user?.role === 'Admin' || user?.role === 'Manager') {
      const uniqueUsers = new Map();
      tasks.forEach(task => {
        if (task.assignedTo) {
          uniqueUsers.set(task.assignedTo._id, task.assignedTo);
        }
      });
      setUsers(Array.from(uniqueUsers.values()));
    }
  }, [tasks, user]);

  const handleCreateTask = async (taskData, files = []) => {
    const result = await dispatch(createTask({ taskData, files }));
    if (createTask.fulfilled.match(result)) {
      setShowTaskForm(false);
    } else {
      alert(result.payload || 'Failed to create task');
    }
  };

  const handleUpdateTask = async (taskData, files = []) => {
    const result = await dispatch(updateTask({ taskId: editingTask._id, taskData, files }));
    if (updateTask.fulfilled.match(result)) {
      setEditingTask(null);
      setShowTaskForm(false);
    } else {
      alert(result.payload || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    const result = await dispatch(deleteTask(taskId));
    if (deleteTask.rejected.match(result)) {
      alert(result.payload || 'Failed to delete task');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleFilterChange = (e) => {
    dispatch(setFilters({ [e.target.name]: e.target.value }));
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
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
        <button className="btn-logout" onClick={() => dispatch(logout())}>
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

            <button className="btn-clear-filters" onClick={handleClearFilters}>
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

