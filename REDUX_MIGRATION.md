# Redux Toolkit Migration Guide

This document explains the migration from React Context API to Redux Toolkit for state management.

## Why Redux Toolkit?

- **Centralized State**: All application state in one place
- **Better DevTools**: Redux DevTools for debugging
- **Performance**: Optimized re-renders with selectors
- **Scalability**: Easier to manage complex state as app grows
- **Async Handling**: Built-in support for async operations with thunks

## Store Structure

```
store/
├── store.js           # Main store configuration
├── hooks.js           # Typed hooks (useAppDispatch, useAppSelector)
└── slices/
    ├── authSlice.js   # Authentication state
    └── tasksSlice.js  # Tasks state
```

## Auth Slice

### State
```javascript
{
  user: User | null,
  token: string | null,
  isAuthenticated: boolean,
  loading: boolean,
  error: string | null
}
```

### Actions
- `loginUser(email, password)` - Async thunk for login
- `registerUser(userData)` - Async thunk for registration
- `getCurrentUser()` - Async thunk to verify token
- `logout()` - Clear auth state
- `clearError()` - Clear error message
- `setLoading(boolean)` - Set loading state

### Usage
```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser, logout } from '../store/slices/authSlice';

const dispatch = useAppDispatch();
const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

// Login
dispatch(loginUser({ email, password }));

// Logout
dispatch(logout());
```

## Tasks Slice

### State
```javascript
{
  tasks: Task[],
  currentTask: Task | null,
  loading: boolean,
  error: string | null,
  filters: {
    status: string,
    priority: string,
    assignedTo: string
  }
}
```

### Actions
- `fetchTasks(filters)` - Fetch tasks with optional filters
- `fetchTaskById(id)` - Fetch single task
- `createTask({ taskData, files })` - Create new task
- `updateTask({ taskId, taskData, files })` - Update task
- `deleteTask(taskId)` - Delete task
- `assignTask({ taskId, userId })` - Assign task to user
- `setFilters(filters)` - Update filter state
- `clearFilters()` - Reset filters
- `clearError()` - Clear error message
- `clearCurrentTask()` - Clear selected task

### Usage
```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchTasks, createTask, setFilters } from '../store/slices/tasksSlice';

const dispatch = useAppDispatch();
const { tasks, loading, filters } = useAppSelector((state) => state.tasks);

// Fetch tasks
dispatch(fetchTasks({ status: 'Pending' }));

// Create task
dispatch(createTask({ taskData, files }));

// Update filters
dispatch(setFilters({ status: 'In Progress' }));
```

## Migration Changes

### Before (Context API)
```javascript
import { useAuth } from '../context/AuthContext';

const { user, login, logout } = useAuth();
```

### After (Redux Toolkit)
```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser, logout } from '../store/slices/authSlice';

const dispatch = useAppDispatch();
const { user } = useAppSelector((state) => state.auth);

dispatch(loginUser({ email, password }));
dispatch(logout());
```

## Benefits

1. **Centralized State**: All state in Redux store
2. **DevTools**: Debug state changes with Redux DevTools
3. **Async Operations**: Built-in thunks for API calls
4. **Type Safety**: Better TypeScript support (if using TS)
5. **Performance**: Optimized re-renders
6. **Testing**: Easier to test with Redux

## Redux DevTools

Install Redux DevTools browser extension to:
- Inspect state changes
- Time-travel debugging
- View action history
- Export/import state

## Best Practices

1. Use `useAppSelector` for reading state
2. Use `useAppDispatch` for dispatching actions
3. Keep slices focused on specific domains
4. Use async thunks for API calls
5. Handle loading and error states in slices

