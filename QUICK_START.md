# Quick Start Guide

## Prerequisites
- Node.js installed
- MongoDB running (local or MongoDB Atlas)

## Step 1: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=30d
```

Start backend:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

## Step 2: Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Step 3: Test the Application

1. Open `http://localhost:5173` in your browser
2. Register a new account (you can choose Admin, Manager, or User role)
3. Login with your credentials
4. Start creating and managing tasks!

## Testing Different Roles

### Admin Account
- Can see all tasks
- Can create, edit, and delete any task
- Can assign tasks to any user

### Manager Account
- Can see all tasks
- Can create tasks
- Can assign tasks to any user
- Can edit any task
- Can delete tasks they created or are assigned to

### User Account
- Can only see tasks assigned to them
- Can create tasks (assigned to themselves)
- Can edit/delete only their own tasks

## Sample Test Flow

1. Register as an **Admin**
2. Create a few tasks
3. Register as a **Manager**
4. Login as Manager - you should see all tasks
5. Assign a task to yourself
6. Register as a **User**
7. Login as User - you should only see tasks assigned to you

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your `MONGO_URI` in `.env`
- For MongoDB Atlas, use the connection string provided

### CORS Errors
- Make sure backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`

### Authentication Errors
- Clear browser localStorage
- Make sure JWT_SECRET is set in backend `.env`
- Check that token is being sent in request headers

## API Testing

You can test the API using tools like Postman or curl:

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"User"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Get Tasks (with token)
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

