
import { useEffect, useRef, useState } from "react";

function Todo(props) {
  const [isEditing, setEditing] = useState(false);
  const [newName, setNewName] = useState(props.name);
  const [newProjectId, setNewProjectId] = useState(
    props.projectId || ""
  );

  const editFieldRef = useRef(null);
  const editButtonRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();

    if (!newName.trim()) return;

    props.editTask(props.id, newName, newProjectId);

    setEditing(false);
  }

  useEffect(() => {
    if (isEditing) {
      setNewName(props.name);
      setNewProjectId(props.projectId || "");
      editFieldRef.current?.focus();
    }
  }, [isEditing, props.name, props.projectId]);

  const editingTemplate = (
    <form className="stack-small" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="todo-label" htmlFor={`edit-${props.id}`}>
          Название задачи
        </label>

        <input
          id={`edit-${props.id}`}
          className="todo-text"
          type="text"
          value={newName}
          onChange={event => setNewName(event.target.value)}
          ref={editFieldRef}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor={`project-${props.id}`}>
          Перенести в проект:
        </label>

        <select
          id={`project-${props.id}`}
          value={newProjectId}
          onChange={event => setNewProjectId(event.target.value)}
        >
          <option value="">Без проекта</option>

          {props.projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="btn-group">
        <button
          type="button"
          className="btn todo-cancel"
          onClick={() => setEditing(false)}
        >
          Отмена
        </button>

        <button type="submit" className="btn btn__primary todo-edit">
          Сохранить
        </button>
      </div>
    </form>
  );

  const project = props.projects.find(
    item => item.id === props.projectId
  );

  const viewTemplate = (
    <div className="stack-small">
      <div className="c-cb">
        <input
          id={`task-${props.id}`}
          type="checkbox"
          checked={props.completed}
          onChange={() => props.toggleTaskCompleted(props.id)}
        />

        <label className="todo-label" htmlFor={`task-${props.id}`}>
          {props.name}
        </label>
      </div>

      <p>
        <small>
          Проект: {project ? project.name : "Без проекта"}
        </small>
      </p>

      <div className="btn-group">
        <button
          type="button"
          className="btn"
          onClick={() => setEditing(true)}
          ref={editButtonRef}
        >
          Изменить
        </button>

        <button
          type="button"
          className="btn btn__danger"
          onClick={() => props.deleteTask(props.id)}
        >
          Удалить
        </button>
      </div>
    </div>
  );

  return (
    <li className="todo">
      {isEditing ? editingTemplate : viewTemplate}
    </li>
  );
}

export default Todo;
