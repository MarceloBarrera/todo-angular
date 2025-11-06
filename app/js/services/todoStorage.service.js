/**
 * localStorage persistence factory
 * Demonstrates: AngularJS factory pattern, DI annotations for minification
 */
"use strict";

import todoApp from "../app.module.js";

// Factory with array notation for safe minification
// This pattern ensures the dependency names are preserved after minification
todoApp.factory("todoStorage", [
  "$window",
  function ($window) {
    var localStorage = $window.localStorage;
    var STORAGE_KEY = "todoApp.todos";

    // Returns factory object with methods
    return {
      /**
       * Get todos from localStorage
       * Returns empty array if storage is empty or parse fails
       */
      getTodos: function () {
        try {
          var todosJson = localStorage.getItem(STORAGE_KEY);
          return todosJson ? JSON.parse(todosJson) : [];
        } catch (error) {
          console.error("Error reading from localStorage:", error);
          return [];
        }
      },

      /**
       * Save todos to localStorage
       * Handles errors gracefully
       */
      saveTodos: function (todos) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
        } catch (error) {
          console.error("Error saving to localStorage:", error);
        }
      },

      /**
       * Generate unique ID for new todos
       * Uses timestamp + random number for uniqueness
       */
      generateId: function () {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
      },
    };
  },
]);
