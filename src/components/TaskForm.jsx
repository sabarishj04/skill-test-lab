import { useState } from 'react';

export default function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask(trimmed, priority);
    setTitle('');
    setPriority('Medium');
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="new-task-input">
        New task
      </label>
      <input
        id="new-task-input"
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Add a new task..."
      />
      <label className="sr-only" htmlFor="task-priority">
        Priority
      </label>
      <select
        id="task-priority"
        className="priority-select"
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
      >
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <button type="submit" disabled={!title.trim()}>Add Task</button>
    </form>
  );
}
