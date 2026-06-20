import { useEffect, useMemo, useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import { useSocket } from '../hooks/useSocket';
import { getTasks, createTask, updateTask, updateTaskStatus, deleteTask } from '../api/tasks';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export default function DashboardPage() {
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Initial load. `loading` already starts true, so there's nothing to set synchronously here.
  useEffect(() => {
    let cancelled = false;
    getTasks()
      .then((data) => {
        if (!cancelled) setTasks(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load your tasks. Try refreshing.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Real-time sync: merge events from the server as they arrive
  useEffect(() => {
    if (!socket) return;

    function handleCreated(task) {
      setTasks((prev) => (prev.some((t) => t._id === task._id) ? prev : [task, ...prev]));
    }
    function handleUpdated(task) {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    }
    function handleDeleted({ id }) {
      setTasks((prev) => prev.filter((t) => t._id !== id));
    }

    socket.on('task:created', handleCreated);
    socket.on('task:updated', handleUpdated);
    socket.on('task:deleted', handleDeleted);

    return () => {
      socket.off('task:created', handleCreated);
      socket.off('task:updated', handleUpdated);
      socket.off('task:deleted', handleDeleted);
    };
  }, [socket]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    const grouped = { todo: [], 'in-progress': [], done: [] };
    filteredTasks.forEach((task) => grouped[task.status]?.push(task));
    return grouped;
  }, [filteredTasks]);

  const handleStatusChange = useCallback(async (id, status) => {
    // Optimistic update so the UI feels instant; the socket event will confirm it
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
    try {
      await updateTaskStatus(id, status);
    } catch {
      // Revert on failure by re-fetching
      const fresh = await getTasks();
      setTasks(fresh);
    }
  }, []);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await deleteTask(id);
    } catch {
      setTasks(prevTasks);
    }
  }, [tasks]);

  function openCreateModal() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleFormSubmit(payload) {
    if (editingTask) {
      const updated = await updateTask(editingTask._id, payload);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } else {
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Your tasks</h1>
            <p className="dashboard-sub">
              {tasks.length} total · {tasksByStatus.done.length} done
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            + New task
          </button>
        </div>

        <div className="dashboard-filters">
          <input
            type="search"
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            aria-label="Search tasks"
          />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="filter-select"
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {loadError && <div className="form-error" style={{ marginBottom: 16 }}>{loadError}</div>}

        {loading ? (
          <div className="screen-center">
            <div className="spinner" aria-label="Loading tasks" />
          </div>
        ) : (
          <div className="board">
            {COLUMNS.map((col) => (
              <div key={col.key} className="board-column">
                <div className="board-column-header">
                  <h2>{col.label}</h2>
                  <span className="board-count">{tasksByStatus[col.key].length}</span>
                </div>
                <div className="board-column-body">
                  {tasksByStatus[col.key].length === 0 ? (
                    <p className="board-empty">Nothing here yet.</p>
                  ) : (
                    tasksByStatus[col.key].map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onStatusChange={handleStatusChange}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <TaskFormModal
        open={modalOpen}
        initialTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
