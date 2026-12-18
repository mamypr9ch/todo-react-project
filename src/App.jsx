import { useState, useEffect, useRef } from "react";
import Form from "./components/Form";
import FilterButton from "./components/FilterButton";
import Todo from "./components/Todo";
import { nanoid } from "nanoid";

function usePrevious(value) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current = value;
  });

  return ref.current;
}

const FILTER_MAP = {
  All: () => true,
  Active: (task) => !task.completed,
  Completed: (task) => task.completed,
};

const FILTER_NAMES = Object.keys(FILTER_MAP);

function App(props) {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("todo-tasks");
    return saved ? JSON.parse(saved) : props.tasks.map(task => ({
      ...task,
      projectId: null
    }));
  });

  const [projects, setProjects] = useState(() => {
    return JSON.parse(localStorage.getItem("todo-projects") || "[]");
  });

  const [selectedProject, setSelectedProject] = useState("all");
  const [filter, setFilter] = useState("All");
  const [projectName, setProjectName] = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("todo-projects", JSON.stringify(projects));
  }, [projects]);

  function addProject(event) {
    event.preventDefault();

    const name = projectName.trim();

    if (!name) return;

    const project = {
      id: nanoid(),
      name
    };

    setProjects([...projects, project]);
    setProjectName("");
  }

  function renameProject(id, newName) {
    const name = newName.trim();

    if (!name) return;

    setProjects(projects.map(project =>
      project.id === id ? { ...project, name } : project
    ));

    setEditingProject(null);
  }

  function deleteProject(id) {
    const hasTasks = tasks.some(task => task.projectId === id);

    if (hasTasks) {
      setMessage("Нельзя удалить проект, пока в нём есть задачи!");
      return;
    }

    setProjects(projects.filter(project => project.id !== id));

    if (selectedProject === id) {
      setSelectedProject("all");
    }

    setMessage("Проект успешно удалён.");
  }

  function addTask(name, projectId) {
    if (!name.trim()) return;

    const newTask = {
      id: "todo-" + nanoid(),
      name: name.trim(),
      completed: false,
      projectId: projectId || null
    };

    setTasks([...tasks, newTask]);
  }

  function toggleTaskCompleted(id) {
    setTasks(tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));
  }

  function deleteTask(id) {
    setTasks(tasks.filter(task => task.id !== id));
  }

  function editTask(id, newName, projectId) {
    if (!newName.trim()) return;

    setTasks(tasks.map(task =>
      task.id === id
        ? {
          ...task,
          name: newName.trim(),
          projectId: projectId || null
        }
        : task
    ));
  }

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = FILTER_MAP[filter](task);

    const matchesProject =
      selectedProject === "all" ||
      (selectedProject === "none"
        ? task.projectId === null
        : task.projectId === selectedProject);

    return matchesStatus && matchesProject;
  });

  function renderTasks(taskArray) {
    return taskArray.map(task => (
      <Todo
        key={task.id}
        id={task.id}
        name={task.name}
        completed={task.completed}
        projectId={task.projectId}
        projects={projects}
        toggleTaskCompleted={toggleTaskCompleted}
        deleteTask={deleteTask}
        editTask={editTask}
      />
    ));
  }

  const filterList = FILTER_NAMES.map(name => (
    <FilterButton
      key={name}
      name={name}
      isPressed={name === filter}
      setFilter={setFilter}
    />
  ));

  const listHeadingRef = useRef(null);
  const prevTaskLength = usePrevious(tasks.length);

  useEffect(() => {
    if (prevTaskLength !== null && tasks.length < prevTaskLength) {
      listHeadingRef.current?.focus();
    }
  }, [tasks.length, prevTaskLength]);

  const unassignedTasks = filteredTasks.filter(
    task => task.projectId === null
  );

  const assignedTasks = filteredTasks.filter(
    task => task.projectId !== null
  );

  return (
    <div className="todoapp stack-large">
      <h1>TodoMatic</h1>

      <section>
        <h2>Управление проектами</h2>

        <form onSubmit={addProject}>
          <input
            type="text"
            placeholder="Название нового проекта"
            value={projectName}
            onChange={event => setProjectName(event.target.value)}
          />
          <button type="submit" className="btn btn__primary">
            Добавить проект
          </button>
        </form>

        {message && (
          <p role="status">
            {message}
            <button type="button" onClick={() => setMessage("")}>
              Закрыть
            </button>
          </p>
        )}

        <ul>
          {projects.map(project => (
            <li key={project.id}>
              {editingProject === project.id ? (
                <form
onSubmit={event => {
                  event.preventDefault();
                  renameProject(project.id, event.target.projectName.value);
                }}>
                  <input
                    name="projectName"
                    defaultValue={project.name}
                    required
                  />

                  <button type="submit">Сохранить</button>
                  <button
                    type="button"

                    onClick={() => setEditingProject(null)}
                  >
                    Отмена
                  </button>
                </form>
              ) : (
                <>
                  {project.name}
                  <button
                    type="button"
                    onClick={() => setEditingProject(project.id)}
                  >
                    Переименовать
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                  >
                    Удалить
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      <hr />

      <h2>Выбор проекта</h2>

      <select
        value={selectedProject}
        onChange={event => setSelectedProject(event.target.value)}
      >
        <option value="all">Все задачи</option>
        {projects.map(project => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
        <option value="none">Без проекта</option>
      </select>

      <Form addTask={addTask} projects={projects} />

      <div className="filters btn-group stack-exception">
        {filterList}
      </div>

      <h2 id="list-heading" tabIndex="-1" ref={listHeadingRef}>
        {filteredTasks.length} задач
      </h2>

      {selectedProject === "all" ? (
        <>
          <h3>Задачи по проектам</h3>
          {projects.map(project => {
            const projectTasks = assignedTasks.filter(
              task => task.projectId === project.id
            );

            if (!projectTasks.length) return null;

            return (
              <section key={project.id}>
                <h3>{project.name}</h3>
                <ul className="todo-list">
                  {renderTasks(projectTasks)}
                </ul>
              </section>
            );
          })}

          <h3>Без проекта</h3>
          <ul className="todo-list">
            {renderTasks(unassignedTasks)}
          </ul>
        </>
      ) : (
        <ul className="todo-list">
          {renderTasks(filteredTasks)}
        </ul>
      )}
    </div>
  );
}

export default App;
