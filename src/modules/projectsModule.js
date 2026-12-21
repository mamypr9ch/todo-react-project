
export function addProject(projects, project) {
  return [...projects, project];
}

export function renameProject(projects, id, newName) {
  const name = newName.trim();

  if (!name) return projects;

  return projects.map(project =>
    project.id === id ? { ...project, name } : project
  );
}

export function canDeleteProject(tasks, projectId) {
  return !tasks.some(task => task.projectId === projectId);
}

export function deleteProject(projects, id) {
  return projects.filter(project => project.id !== id);
}

export function addTask(tasks, task) {
  if (!task.name.trim()) return tasks;

  return [...tasks, {
    ...task,
    name: task.name.trim(),
    completed: false,
    projectId: task.projectId || null
  }];
}

export function toggleTaskCompleted(tasks, id) {
  return tasks.map(task =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );
}

export function deleteTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}

export function editTask(tasks, id, newName, projectId) {
  const name = newName.trim();

  if (!name) return tasks;

  return tasks.map(task =>
    task.id === id
      ? { ...task, name, projectId: projectId || null }
      : task
  );
}

export function filterTasks(tasks, filter, selectedProject) {
  return tasks.filter(task => {
    const matchesStatus =
      filter === "All" ||
      (filter === "Active" && !task.completed) ||
      (filter === "Completed" && task.completed);

    const matchesProject =
      selectedProject === "all" ||
      (selectedProject === "none"
        ? task.projectId === null
        : task.projectId === selectedProject);

    return matchesStatus && matchesProject;
  });
}
