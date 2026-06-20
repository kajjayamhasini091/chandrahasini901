const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'done') return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className={`task-card priority-${task.priority}`}>
      <div className="task-card-top">
        <h3 className="task-title">{task.title}</h3>
        <span className={`priority-pill priority-pill-${task.priority}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta-row">
        {task.dueDate && (
          <span className={`due-chip ${overdue ? 'due-chip-overdue' : ''}`}>
            {overdue ? 'Overdue: ' : 'Due '}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      <div className="task-actions">
        <select
          className="status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          aria-label={`Change status for ${task.title}`}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <div className="task-actions-buttons">
          <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
            Edit
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(task._id)}
            aria-label="Delete task"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
