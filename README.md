# MERN Stack Task Management Application

A full-stack task management application with Role-Based Access Control (RBAC) built with MongoDB, Express, React, and Node.js. This application provides comprehensive task management features with file attachments, user management, and role-based dashboards.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with secure token handling
- Role-based access control with three roles:
  - **Admin**: Full access to manage users and tasks
  - **Manager**: Can assign tasks and track progress
  - **User**: Can only view and manage their own tasks

### Task Management
- Create, read, update, and delete tasks
- Task assignment (Managers/Admins only)
- File attachments support via Cloudinary (images, PDFs, documents)
- Upload up to 5 files per task (10MB each)
- Direct Cloudinary URLs for file access
- Filter tasks by:
  - Status (Pending, In Progress, Completed)
  - Priority (Low, Medium, High)
  - Assigned User
- Task details include:
  - Title and description
  - Assigned user
  - Status and priority
  - Due date
  - Attachments (with download links)

### User Management (Admin Only)
- View all users
- Update user information and roles
- Delete users
- User statistics dashboard

### Role-Based Dashboards
- **Admin Dashboard**: Complete overview with all tasks and user management
- **Manager Dashboard**: Task assignment interface and team task tracking
- **User Dashboard**: Personal task management with statistics

### UI/UX
- Modern, responsive design with Tailwind CSS
- Mobile-friendly interface
- Real-time task updates
- Intuitive navigation

## 📋 Project Structure

```
rbac/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication middleware
│   │   ├── rbac.js            # Role-based access control middleware
│   │   └── upload.js          # File upload middleware (multer)
│   ├── models/
│   │   ├── User.js            # User model
│   │   └── Task.js            # Task model with attachments
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── tasks.js           # Task routes with file upload
│   │   └── users.js           # User management routes (Admin)
│   ├── uploads/               # File uploads directory
│   ├── server.js              # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── context/          # React context
│   │   │   └── AuthContext.jsx
│   │   ├── pages/            # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AdminPanel.jsx
│   │   ├── services/         # API services
│   │   │   └── api.js
│   │   └── App.jsx
│   └── package.json
├── postman_collection.json    # Postman API collection
└── README.md
```

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** (jsonwebtoken) - Authentication
- **bcryptjs** - Password hashing
- **multer** - File upload handling (memory storage)
- **Cloudinary** - Cloud-based file storage and CDN
- **dotenv** - Environment variables
- **cors** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Toolkit** - State management
- **React Redux** - Redux bindings for React

## 📦 Installation and Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Note**: See `CLOUDINARY_SETUP.md` for detailed Cloudinary setup instructions.

4. Create the uploads directory:
```bash
mkdir uploads
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is taken)

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "User"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Task Endpoints

#### Get All Tasks (with filters)
```http
GET /api/tasks?status=Pending&priority=High&assignedTo=user_id
Authorization: Bearer <token>
```

#### Get Single Task
```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

#### Create Task (with file upload)
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- title: string (required)
- description: string (required)
- assignedTo: string (user ID)
- status: "Pending" | "In Progress" | "Completed"
- priority: "Low" | "Medium" | "High"
- dueDate: date (required)
- attachments: file[] (optional, max 5 files, 10MB each)
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data: (same as create, all fields optional)
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

#### Assign Task (Manager/Admin only)
```http
POST /api/tasks/:id/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "assignedTo": "user_id"
}
```

#### Get Attachment URL (redirects to Cloudinary)
```http
GET /api/tasks/:id/attachments/:publicId
Authorization: Bearer <token>

Note: Returns redirect to Cloudinary URL. Files are directly accessible via Cloudinary.
```

#### Delete Attachment (from Cloudinary)
```http
DELETE /api/tasks/:id/attachments/:publicId
Authorization: Bearer <token>

Note: Deletes file from both Cloudinary and database
```

### User Management Endpoints (Admin Only)

#### Get All Users
```http
GET /api/users
Authorization: Bearer <token>
```

#### Get Single User
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update User
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "updated@example.com",
  "role": "Manager"
}
```

#### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

## 🔐 Role Permissions

### Admin
- ✅ Full access to all tasks
- ✅ Can create, read, update, and delete any task
- ✅ Can assign tasks to any user
- ✅ Can manage users (view, update, delete)
- ✅ Can update user roles
- ✅ Access to Admin Panel

### Manager
- ✅ Can view all tasks
- ✅ Can create tasks
- ✅ Can assign tasks to any user
- ✅ Can update any task
- ✅ Can delete tasks they created or are assigned to
- ✅ Can track team progress

### User
- ✅ Can only view tasks assigned to them
- ✅ Can create tasks (assigned to themselves by default)
- ✅ Can update tasks assigned to them
- ✅ Can delete tasks assigned to them
- ❌ Cannot assign tasks to others
- ❌ Cannot view other users' tasks

## 📊 Database Models

### User
```javascript
{
  name: String (required),
  email: String (required, unique),
  role: String (enum: ['Admin', 'Manager', 'User']),
  password: String (required, hashed),
  profilePic: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```javascript
{
  title: String (required),
  description: String (required),
  assignedTo: ObjectId (ref: User, required),
  status: String (enum: ['Pending', 'In Progress', 'Completed']),
  priority: String (enum: ['Low', 'Medium', 'High']),
  dueDate: Date (required),
  createdBy: ObjectId (ref: User, required),
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    mimetype: String,
    size: Number,
    uploadedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing with Postman

A complete Postman collection is included in the repository (`postman_collection.json`). 

### Importing the Collection

1. Open Postman
2. Click "Import" button
3. Select `postman_collection.json` file
4. The collection will be imported with all endpoints

### Setting Up Environment Variables

1. Create a new environment in Postman
2. Add variables:
   - `base_url`: `http://localhost:5000`
   - `token`: (will be set after login)

### Using the Collection

1. First, register or login using the Authentication endpoints
2. Copy the token from the response
3. Set the `token` variable in your Postman environment
4. All subsequent requests will use this token automatically

## 🎨 UI Components

### Authentication Pages
- **Login**: User login with email and password
- **Register**: User registration with role selection

### Dashboard
- **Task List**: Display tasks with filtering options
- **Task Cards**: Visual representation of tasks with status and priority badges
- **Task Form**: Create/edit tasks with file upload support
- **Statistics**: Role-based statistics cards

### Admin Panel
- **User Management**: View, edit, and delete users
- **User Statistics**: Overview of users by role
- **Role Management**: Update user roles

## 🔒 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT token-based authentication
- Token expiration (configurable)
- Role-based access control middleware
- Input validation and sanitization
- File upload validation (type and size)
- Support for images (JPEG, PNG, GIF, WebP, SVG, BMP)
- Support for documents (PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV, RTF, ZIP, RAR, ODT, ODS, ODP)
- CORS configuration
- Environment variables for sensitive data
- Protected routes on frontend

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

Built with Tailwind CSS for consistent styling across all devices.

## 🚀 Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in environment variables
2. Update `MONGO_URI` to production MongoDB instance
3. Set a strong `JWT_SECRET`
4. Ensure `uploads` directory has write permissions
5. Use a process manager like PM2

### Frontend Deployment

1. Build the production bundle:
```bash
cd frontend
npm run build
```

2. Deploy the `dist` folder to a static hosting service (Vercel, Netlify, etc.)
3. Update `VITE_API_URL` to production API URL

## 🤝 Contribution Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style
- Follow ESLint rules
- Use meaningful variable names
- Add comments for complex logic
- Write descriptive commit messages

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGO_URI` in `.env`
- For MongoDB Atlas, verify connection string and network access

### CORS Errors
- Verify backend CORS configuration
- Check `VITE_API_URL` in frontend `.env`
- Ensure backend is running on correct port

### File Upload Issues
- Verify Cloudinary credentials in `.env` file
- Check Cloudinary dashboard for uploaded files
- Verify file size limits (10MB per file)
- Ensure file types are allowed (images, PDFs, documents)
- See `CLOUDINARY_SETUP.md` for detailed setup instructions

### Authentication Errors
- Clear browser localStorage
- Verify `JWT_SECRET` is set in backend `.env`
- Check token expiration settings

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review the Postman collection for API examples

## 🎯 Future Enhancements

- [ ] Task comments and discussions
- [ ] Email notifications for task assignments
- [ ] Task due date reminders
- [ ] Advanced analytics and reports
- [ ] Real-time updates with WebSockets
- [ ] Task templates
- [ ] Bulk task operations
- [ ] Export tasks to CSV/PDF
- [ ] Calendar view for tasks
- [ ] Task dependencies and subtasks

---

**Built with ❤️ using the MERN stack**
