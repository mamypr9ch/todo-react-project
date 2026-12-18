
import { useState } from "react";

function Form(props) {
  const [name, setName] = useState("");
  const [projectId, setProjectId] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) return;

    props.addTask(name, projectId);
    setName("");
    setProjectId("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="label-wrapper">
        <label htmlFor="new-todo-input" className="label__lg">
          Новая задача
        </label>
      </h2>

      <input
        type="text"
        id="new-todo-input"
        className="input input__lg"
        placeholder="Введите название задачи"
        value={name}
        onChange={event => setName(event.target.value)}
        required
      />

      <label htmlFor="task-project">
        Выберите проект:
      </label>

      <select
        id="task-project"
        value={projectId}
        onChange={event => setProjectId(event.target.value)}
      >
        <option value="">Без проекта</option>

        {props.projects.map(project => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>

      <button type="submit" className="btn btn__primary btn__lg">
        Добавить задачу
      </button>
    </form>
  );
}

export default Form;
