import { useState } from 'react';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
};

function taskToForm(task) {
  if (!task) return EMPTY_FORM;
  return {
    title: task.title || '',
    description: task.description || '',
    status: task.status || 'todo',
    priority: task.priority || 'medium',
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  };
}

export default function TaskFormModal({ open, initialTask, onClose, onSubmit }) {
  const [form, setForm] = useState(() => taskToForm(initialTask));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [syncKey, setSyncKey] = useState(null); // tracks which (open, taskId) pair the form currently reflects

  // Re-sync the form whenever the modal transitions to "open" for a given task,
  // without reacting to every prop change (avoids setState-in-effect).
  const currentTaskId = initialTask?._id ?? 'new';
  const nextSyncKey = open ? `open:${currentTaskId}` : 'closed';
  if (nextSyncKey !== syncKey) {
    setSyncKey(nextSyncKey);
    if (open) {
      setForm(taskToForm(initialTask));
      setError('');
    }
  }

  if (!open) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Give the task a title.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        dueDate: form.dueDate || null,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the task. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{initialTask ? 'Edit task' : 'New task'}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          {error && <div className="form-error">{error}</div>}

          <label className="field">
            <span>Title</span>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Finish dashboard wireframes"
              maxLength={120}
              autoFocus
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add any extra detail (optional)"
              rows={3}
              maxLength={2000}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Status</span>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="field">
              <span>Priority</span>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Due date</span>
            <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : initialTask ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
