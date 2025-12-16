const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const authenticate = require('../middleware/auth');
const { canAssignTasks, isAdmin } = require('../middleware/rbac');
const upload = require('../middleware/upload');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', upload.array('attachments', 5), async (req, res) => {
  try {
    const { title, description, assignedTo, status, priority, dueDate } = req.body;

    // Validation
    if (!title || !description || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and due date'
      });
    }

    // Check if assignedTo is valid (if provided)
    let assignedUserId = req.user._id; // Default to current user
    
    if (assignedTo) {
      // Only Managers and Admins can assign tasks to others
      if (req.user.role === 'Manager' || req.user.role === 'Admin') {
        const assignedUser = await User.findById(assignedTo);
        if (!assignedUser) {
          return res.status(404).json({
            success: false,
            message: 'Assigned user not found'
          });
        }
        assignedUserId = assignedTo;
      }
      // Regular users can only create tasks for themselves
    }

    // Handle file uploads to Cloudinary
    const attachments = [];
    if (req.files && req.files.length > 0) {
      try {
        for (const file of req.files) {
          const cloudinaryResult = await uploadToCloudinary(
            file.buffer,
            file.originalname,
            file.mimetype
          );
          attachments.push({
            url: cloudinaryResult.url,
            public_id: cloudinaryResult.public_id,
            originalName: file.originalname,
            format: cloudinaryResult.format,
            resource_type: cloudinaryResult.resource_type,
            size: cloudinaryResult.bytes
          });
        }
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'Error uploading files to Cloudinary',
          error: uploadError.message
        });
      }
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      assignedTo: assignedUserId,
      status: status || 'Pending',
      priority: priority || 'Medium',
      dueDate,
      createdBy: req.user._id,
      attachments
    });

    // Populate assignedTo and createdBy
    await task.populate('assignedTo', 'name email role profilePic');
    await task.populate('createdBy', 'name email role profilePic');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating task',
      error: error.message
    });
  }
});

// @route   GET /api/tasks
// @desc    Get all tasks (with filtering)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.query;
    
    // Build query based on user role
    let query = {};
    
    if (req.user.role === 'User') {
      // Users can only see tasks assigned to them
      query.assignedTo = req.user._id;
    } else if (req.user.role === 'Manager' || req.user.role === 'Admin') {
      // Managers and Admins can see all tasks
      // If assignedTo filter is provided, use it
      if (assignedTo) {
        query.assignedTo = assignedTo;
      }
    }

    // Add status filter if provided
    if (status) {
      query.status = status;
    }

    // Add priority filter if provided
    if (priority) {
      query.priority = priority;
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email role profilePic')
      .populate('createdBy', 'name email role profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: { tasks }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get a single task
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email role profilePic')
      .populate('createdBy', 'name email role profilePic');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access: Users can only view their own tasks
    if (req.user.role === 'User' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own tasks.'
      });
    }

    res.status(200).json({
      success: true,
      data: { task }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message
    });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', upload.array('attachments', 5), async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access: Users can only update their own tasks
    if (req.user.role === 'User' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own tasks.'
      });
    }

    // Managers and Admins can update any task
    // Regular users can only update tasks assigned to them

    const { title, description, assignedTo, status, priority, dueDate } = req.body;

    // Handle file uploads to Cloudinary
    if (req.files && req.files.length > 0) {
      try {
        for (const file of req.files) {
          const cloudinaryResult = await uploadToCloudinary(
            file.buffer,
            file.originalname,
            file.mimetype
          );
          task.attachments.push({
            url: cloudinaryResult.url,
            public_id: cloudinaryResult.public_id,
            originalName: file.originalname,
            format: cloudinaryResult.format,
            resource_type: cloudinaryResult.resource_type,
            size: cloudinaryResult.bytes
          });
        }
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'Error uploading files to Cloudinary',
          error: uploadError.message
        });
      }
    }

    // Update fields
    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;

    // Handle assignedTo update (only Managers/Admins can reassign)
    if (assignedTo) {
      if (req.user.role === 'Manager' || req.user.role === 'Admin') {
        const assignedUser = await User.findById(assignedTo);
        if (!assignedUser) {
          return res.status(404).json({
            success: false,
            message: 'Assigned user not found'
          });
        }
        task.assignedTo = assignedTo;
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Only Managers and Admins can reassign tasks.'
        });
      }
    }

    await task.save();

    // Populate before sending response
    await task.populate('assignedTo', 'name email role profilePic');
    await task.populate('createdBy', 'name email role profilePic');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: { task }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message
    });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access: 
    // - Admins can delete any task
    // - Managers can delete tasks they created or are assigned to
    // - Users can only delete tasks assigned to them
    if (req.user.role === 'User') {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete your own tasks.'
        });
      }
    } else if (req.user.role === 'Manager') {
      if (task.createdBy.toString() !== req.user._id.toString() && 
          task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete tasks you created or are assigned to.'
        });
      }
    }
    // Admins can delete any task, so no check needed

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message
    });
  }
});

// @route   POST /api/tasks/:id/assign
// @desc    Assign a task to a user (Managers/Admins only)
// @access  Private (Manager/Admin)
router.post('/:id/assign', canAssignTasks, async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({
        success: false,
        message: 'Please provide assignedTo user ID'
      });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return res.status(404).json({
        success: false,
        message: 'Assigned user not found'
      });
    }

    task.assignedTo = assignedTo;
    await task.save();

    // Populate before sending response
    await task.populate('assignedTo', 'name email role profilePic');
    await task.populate('createdBy', 'name email role profilePic');

    res.status(200).json({
      success: true,
      message: 'Task assigned successfully',
      data: { task }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error assigning task',
      error: error.message
    });
  }
});

// @route   GET /api/tasks/:id/attachments/:publicId
// @desc    Get task attachment URL (redirects to Cloudinary)
// @access  Private
router.get('/:id/attachments/:publicId', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access
    if (req.user.role === 'User' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const attachment = task.attachments.find(
      att => att.public_id === req.params.publicId
    );

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found'
      });
    }

    // Redirect to Cloudinary URL
    res.redirect(attachment.url);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching attachment',
      error: error.message
    });
  }
});

// @route   DELETE /api/tasks/:id/attachments/:publicId
// @desc    Delete task attachment from Cloudinary
// @access  Private
router.delete('/:id/attachments/:publicId', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access
    if (req.user.role === 'User' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const attachmentIndex = task.attachments.findIndex(
      att => att.public_id === req.params.publicId
    );

    if (attachmentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found'
      });
    }

    const attachment = task.attachments[attachmentIndex];
    
    // Delete file from Cloudinary
    try {
      await deleteFromCloudinary(attachment.public_id);
    } catch (cloudinaryError) {
      console.error('Error deleting from Cloudinary:', cloudinaryError);
      // Continue to remove from database even if Cloudinary deletion fails
    }

    // Remove from array
    task.attachments.splice(attachmentIndex, 1);
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Attachment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting attachment',
      error: error.message
    });
  }
});

module.exports = router;

