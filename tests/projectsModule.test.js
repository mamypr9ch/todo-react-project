
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  addProject,
  renameProject,
  canDeleteProject,
  deleteProject,
  addTask,
  toggleTaskCompleted,
  deleteTask,
  editTask,
  filterTasks
} from "../src/modules/projectsModule.js";

const fixture = JSON.parse(
  readFileSync(
    new URL("./fixtures/projects.json", import.meta.url),
    "utf8"
  )
);

test("добавление проекта", () => {
  const result = addProject(fixture.projects, {
    id: "p3",
    name: "Дом"
  });

  assert.equal(result.length, 3);
  assert.equal(result[2].name, "Дом");
});

test("переименование проекта", () => {
  const result = renameProject(fixture.projects, "p1", "Университет");

  assert.equal(result[0].name, "Университет");
});

test("запрет удаления проекта с задачами", () => {
  assert.equal(canDeleteProject(fixture.tasks, "p1"), false);
});

test("разрешение удаления пустого проекта", () => {
  assert.equal(canDeleteProject(fixture.tasks, "p3"), true);
});

test("удаление проекта", () => {
  const result = deleteProject(fixture.projects, "p1");

  assert.equal(result.length, 1);
  assert.equal(result.some(project => project.id === "p1"), false);
});

test("добавление задачи", () => {
  const result = addTask(fixture.tasks, {
    id: "t4",
    name: "Новая задача",
    projectId: "p1"
  });

  assert.equal(result.length, 4);
  assert.equal(result[3].completed, false);
});

test("изменение статуса задачи", () => {
  const result = toggleTaskCompleted(fixture.tasks, "t1");

  assert.equal(result[0].completed, true);
});

test("удаление задачи", () => {
  const result = deleteTask(fixture.tasks, "t1");

  assert.equal(result.length, 2);
});

test("редактирование и перенос задачи", () => {
  const result = editTask(
    fixture.tasks,
    "t1",
    "Новая лабораторная",
    "p2"
  );

  assert.equal(result[0].name, "Новая лабораторная");
  assert.equal(result[0].projectId, "p2");
});

test("фильтрация задач без проекта", () => {
  const result = filterTasks(fixture.tasks, "All", "none");

  assert.equal(result.length, 1);
  assert.equal(result[0].id, "t3");
});

test("фильтрация выполненных задач", () => {
  const result = filterTasks(fixture.tasks, "Completed", "all");

  assert.equal(result.length, 1);
  assert.equal(result[0].id, "t2");
});
