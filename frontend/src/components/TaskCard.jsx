import './TaskCard.css';

const TaskCard = ({ task, onEdit, onDelete, canEdit, canDelete }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return '#f44336';
      case 'Medium':
        return '#ff9800';
      case 'Low':
        return '#4caf50';
      default:
        return '#757575';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return '#4caf50';
      case 'In Progress':
        return '#2196f3';
      case 'Pending':
        return '#ff9800';
      default:
        return '#757575';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-badges">
          <span
            className="badge priority"
            style={{ backgroundColor: getPriorityColor(task.priority) }}
          >
            {task.priority}
          </span>
          <span
            className="badge status"
            style={{ backgroundColor: getStatusColor(task.status) }}
          >
            {task.status}
          </span>
        </div>
      </div>

      <p className="task-description">{task.description}</p>

      <div className="task-info">
        <div className="task-assigned">
          <strong>Assigned to:</strong>{' '}
          {task.assignedTo?.name || 'Unassigned'}
        </div>
        <div className="task-due-date">
          <strong>Due:</strong> {formatDate(task.dueDate)}
        </div>
        {task.attachments && task.attachments.length > 0 && (
          <div className="task-attachments">
            <strong>Attachments:</strong>{' '}
            {task.attachments.map((att, index) => (
              <a
                key={index}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="attachment-link"
              >
                {att.originalName || `File ${index + 1}`}
              </a>
            ))}
          </div>
        )}
      </div>

      {(canEdit || canDelete) && (
        <div className="task-actions">
          {canEdit && (
            <button className="btn-edit" onClick={() => onEdit(task)}>
              Edit
            </button>
          )}
          {canDelete && (
            <button className="btn-delete" onClick={() => onDelete(task._id)}>
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;

