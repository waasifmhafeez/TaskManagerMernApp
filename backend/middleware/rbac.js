// Role-Based Access Control Middleware

// Check if user has Admin role
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: 'Access denied. Admin role required.' 
  });
};

// Check if user has Manager role
const isManager = (req, res, next) => {
  if (req.user && (req.user.role === 'Manager' || req.user.role === 'Admin')) {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: 'Access denied. Manager or Admin role required.' 
  });
};

// Check if user is Manager or Admin (for task assignment)
const canAssignTasks = (req, res, next) => {
  if (req.user && (req.user.role === 'Manager' || req.user.role === 'Admin')) {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: 'Access denied. Only Managers and Admins can assign tasks.' 
  });
};

// Check if user owns the resource or is Admin/Manager
const isOwnerOrAdmin = (req, res, next) => {
  if (req.user.role === 'Admin' || req.user.role === 'Manager') {
    return next();
  }
  // For regular users, they can only access their own resources
  // This will be checked in the route handlers
  next();
};

module.exports = {
  isAdmin,
  isManager,
  canAssignTasks,
  isOwnerOrAdmin
};

