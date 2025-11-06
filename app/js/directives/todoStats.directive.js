/**
 * Stats directive with encapsulated styling and functionality
 * Demonstrates: directive definition, controller with $scope usage for events
 */
"use strict";

import "./todoStats.directive.css"; // Import directive-specific styles
import todoApp from "../app.module.js";

todoApp.directive("todoStats", [
  function () {
    return {
      template: `
      <div class="todo-stats">
        <div class="stats-container">
          <div class="stat-item">
            <span class="stat-number">{{stats.totalTodos}}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{stats.activeTodos}}</span>
            <span class="stat-label">Active</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{stats.completedTodos}}</span>
            <span class="stat-label">Completed</span>
          </div>
        </div>
      </div>
    `,
      scope: false, // Inherit parent scope to receive $emit events
      controller: "TodoStatsController",
      controllerAs: "stats",
    };
  },
]);

todoApp.controller("TodoStatsController", [
  "$scope",
  "todoStorage",
  function ($scope, todoStorage) {
    var self = this;

    // Initialize stats properties
    self.totalTodos = 0;
    self.completedTodos = 0;
    self.activeTodos = 0;

    // Calculate stats from storage
    function updateStats() {
      var todos = todoStorage.getTodos();
      self.totalTodos = todos.length;
      self.completedTodos = todos.filter(function (todo) {
        return todo.completed;
      }).length;
      self.activeTodos = self.totalTodos - self.completedTodos;
    }

    // Listen for todo changes using $scope.$on (demonstrates $scope requirement!)
    $scope.$on("todoChanged", function (event, eventType, todo) {
      console.log(
        "TodoStatsController received todoChanged event:",
        eventType,
        todo
      );
      updateStats();
    });

    // Also listen for when todos are initially loaded
    $scope.$on("todosLoaded", function (event) {
      console.log("TodoStatsController received todosLoaded event");
      updateStats();
    });

    // Cleanup on destroy (demonstrates $scope lifecycle!)
    $scope.$on("$destroy", function () {
      console.log("TodoStatsController destroyed - cleanup");
    });

    // Initialize stats on controller creation
    updateStats();
  },
]);
