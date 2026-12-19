import { useEffect, useState } from 'react';
import TaskTracker from './components/TaskTracker.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

const STORAGE_KEY = 'skill-test-lab.tasks';
const VALID_PRIORITIES = new Set(['High', 'Medium', 'Low']);
const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };
const DEFAULT_TASKS = [
  { id: 1, title: 'Review React composition patterns', completed: true, priority: 'Medium' },
  { id: 2, title: 'Build a simple task tracker', completed: false, priority: 'Medium' },
];

function normalizePriority(priority) {
  return VALID_PRIORITIES.has(priority) ? priority : 'Medium';
}

function loadTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_TASKS;

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TASKS;

    return parsed
      .filter((item) => item && typeof item === 'object' && typeof item.title === 'string' && item.title.trim())
      .map((item) => ({
        id: item.id ?? crypto.randomUUID(),
        title: item.title,
        completed: Boolean(item.completed),
        priority: normalizePriority(item.priority),
      }));
  } catch {
    return DEFAULT_TASKS;
  }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or availability errors
    }
  }, [tasks]);

  // Derived directly during render instead of storing redundant state
  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;
  const completionRate = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priority-desc') {
      return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    }
    if (sortBy === 'priority-asc') {
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    }
    return 0;
  });

  if (sortBy === 'newest') {
    visibleTasks.reverse();
  }

  let emptyMessage = 'No tasks match the current filter.';
  if (tasks.length === 0) {
    emptyMessage = 'No tasks yet. Add one above!';
  } else if (filter === 'active') {
    emptyMessage = 'No active tasks. Everything is completed!';
  } else if (filter === 'completed') {
    emptyMessage = 'No completed tasks yet.';
  }

  // Functional state updates ensure we always read the latest tasks array
  function handleAddTask(title, priority) {
    const newTask = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      priority: normalizePriority(priority),
    };
    setTasks((prev) => [...prev, newTask]);
    setStatusMessage(`Task added: ${title}`);
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function handleDeleteTask(id) {
    const target = tasks.find((task) => task.id === id);
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (target) {
      setStatusMessage(`Task deleted: ${target.title}`);
    }
  }

  function handleEditTask(id, nextTitle, nextPriority) {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, title: trimmed, priority: normalizePriority(nextPriority) }
          : task
      )
    );
    setStatusMessage(`Task updated: ${trimmed}`);
  }

  return (
    <main className="app-shell">
      <TaskTracker
        title="Skill Test Lab"
        subtitle="A beginner-friendly React task tracker"
        summary={`${remainingCount} remaining · ${completedCount} completed`}
      >
        <div className="dashboard-stats" aria-label="Task statistics">
          <div className="stat-item">
            <span className="stat-label">Total</span>
            <span className="stat-value">{tasks.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Active</span>
            <span className="stat-value">{remainingCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{completedCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Progress</span>
            <span className="stat-value">{completionRate}%</span>
          </div>
        </div>
        {statusMessage ? (
          <p className="status-feedback" role="status" aria-live="polite">
            {statusMessage}
          </p>
        ) : null}
        <TaskForm onAddTask={handleAddTask} />
        <div className="task-controls">
          <div className="filter-group" role="group" aria-label="Filter tasks">
            <button
              type="button"
              className={`filter-button ${filter === 'all' ? 'is-active' : ''}`}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All ({tasks.length})
            </button>
            <button
              type="button"
              className={`filter-button ${filter === 'active' ? 'is-active' : ''}`}
              aria-pressed={filter === 'active'}
              onClick={() => setFilter('active')}
            >
              Active ({remainingCount})
            </button>
            <button
              type="button"
              className={`filter-button ${filter === 'completed' ? 'is-active' : ''}`}
              aria-pressed={filter === 'completed'}
              onClick={() => setFilter('completed')}
            >
              Completed ({completedCount})
            </button>
          </div>
          <div className="sort-control">
            <label className="sr-only" htmlFor="task-sort">
              Sort by
            </label>
            <select
              id="task-sort"
              className="sort-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority-desc">Priority: High → Low</option>
              <option value="priority-asc">Priority: Low → High</option>
            </select>
          </div>
        </div>
        <TaskList
          tasks={visibleTasks}
          emptyMessage={emptyMessage}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onEdit={handleEditTask}
        />
      </TaskTracker>
    </main>
  );
}
