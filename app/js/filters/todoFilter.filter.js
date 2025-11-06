/**
 * Todo filter filter (meta!)
 * Demonstrates: custom filter
 */
"use strict";

import todoApp from "../app.module.js";

todoApp.filter("todoFilter", function () {
  return function (todos, filter) {
    if (!filter || filter === "all") {
      return todos;
    }

    return todos.filter(function (todo) {
      if (filter === "active") {
        return !todo.completed;
      } else if (filter === "completed") {
        return todo.completed;
      }
      return true;
    });
  };
});
