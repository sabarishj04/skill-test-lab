import { useState } from 'react';

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftPriority, setDraftPriority] = useState(task.priority || 'Medium');

  function startEditing() {
    setDraftTitle(task.title);
    setDraftPriority(task.priority || 'Medium');
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraftTitle(task.title);
    setDraftPriority(task.priority || 'Medium');
    setIsEditing(false);
  }

  function saveEditing() {
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    onEdit(task.id, trimmed, draftPriority);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveEditing();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  }

  if (isEditing) {
    return (
      <li className={`task-item ${task.completed ? 'is-completed' : ''}`}>
        <div className="task-edit-form">
          <input
            type="text"
            className="task-edit-input"
            aria-label="Edit task title"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <select
            className="task-edit-select"
            aria-label="Edit task priority"
            value={draftPriority}
            onChange={(event) => setDraftPriority(event.target.value)}
            onKeyDown={handleKeyDown}
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <div className="task-actions">
            <button
              type="button"
              className="save-button"
              onClick={saveEditing}
              disabled={!draftTitle.trim()}
            >
              Save
            </button>
            <button
              type="button"
              className="cancel-button"
              onClick={cancelEditing}
            >
              Cancel
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={`task-item ${task.completed ? 'is-completed' : ''}`}>
      <label className="task-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="task-title">{task.title}</span>
      </label>
      <span className={`priority-badge priority-${(task.priority || 'Medium').toLowerCase()}`}>
        {task.priority || 'Medium'}
      </span>
      <div className="task-actions">
        {isConfirmingDelete ? (
          <>
            <button
              type="button"
              className="confirm-delete-button"
              onClick={() => onDelete(task.id)}
              aria-label={`Confirm delete ${task.title}`}
            >
              Confirm
            </button>
            <button
              type="button"
              className="cancel-button"
              onClick={() => setIsConfirmingDelete(false)}
              aria-label={`Cancel delete ${task.title}`}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="edit-button"
              onClick={startEditing}
              aria-label={`Edit ${task.title}`}
            >
              Edit
            </button>
            <button
              type="button"
              className="delete-button"
              onClick={() => setIsConfirmingDelete(true)}
              aria-label={`Delete ${task.title}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
