/**
 * Main TODOs controller
 * Demonstrates: $scope usage, DI annotations, CRUD operations, event communication
 */
"use strict";

import todoApp from "../app.module.js";

// Controller with array notation for DI (safe for minification)
todoApp.controller("TodosController", [
  "$scope",
  "$timeout",
  "todoStorage",
  "filter",
  function ($scope, $timeout, todoStorage, filter) {
    var self = this;

    // Initialize controller properties
    self.todos = [];
    self.editing = null;
    self.showSuccessMessage = false;
    self.showSuccessEditedMessage = false;

    // Filter options for navigation directive
    self.filterOptions = [
      { name: "all", path: "#/", label: "All" },
      { name: "active", path: "#/active", label: "Active" },
      { name: "completed", path: "#/completed", label: "Completed" },
    ];

    // Set filter from route resolve - no path watching needed!
    self.filter = filter;

    /**
     * Load todos from localStorage on initialization
     * Called when controller is instantiated
     */
    function loadTodos() {
      self.todos = todoStorage.getTodos();

      // Broadcast initial load event for stats updates
      $scope.$emit("todosLoaded");
    }

    /**
     * Save todos to localStorage
     * Called after every mutation to persist changes
     */
    function saveTodos() {
      todoStorage.saveTodos(self.todos);
    }

    /**
     * Add new todo with validation
     * Accepts todo data as parameter
     */
    self.addTodo = function (todoData) {
      if (!todoData || !todoData.title || !todoData.title.trim()) {
        return null;
      }

      var todo = {
        id: todoStorage.generateId(),
        title: todoData.title.trim(),
        description: (todoData.description || "").trim(),
        completed: todoData.completed || false,
        order: self.todos.length,
      };

      self.todos.push(todo);
      saveTodos();

      // Broadcast event for stats controller (demonstrates $scope usage)
      $scope.$emit("todoChanged", "added", todo);

      return todo;
    };

    /**
     * Toggle todo completion status
     * Directly modifies todo property
     */
    self.toggleComplete = function () {
      // Trust ng-model to set the value; just persist
      saveTodos();

      // Broadcast event for stats updates (demonstrates $scope usage)
      $scope.$emit("todoChanged", "toggled");
    };

    /**
     * Delete todo from list
     * Removes from self.todos array
     */
    self.deleteTodo = function (todo) {
      var index = self.todos.indexOf(todo);
      if (index !== -1) {
        self.todos.splice(index, 1);
        saveTodos();

        // Broadcast event for stats updates (demonstrates $scope usage)
        $scope.$emit("todoChanged", "deleted", todo);
      }
    };

    /**
     * Move todo up or down in list
     * Demonstrates reordering functionality
     */
    self.moveTodo = function (todo, direction) {
      var index = self.todos.indexOf(todo);
      if (index === -1) return;

      var newIndex = direction === "up" ? index - 1 : index + 1;

      // Check boundaries
      if (newIndex >= 0 && newIndex < self.todos.length) {
        // Swap items
        var temp = self.todos[index];
        self.todos[index] = self.todos[newIndex];
        self.todos[newIndex] = temp;

        saveTodos();
      }
    };

    /**
     * Handle drag and drop reordering
     * Called when user drops a todo onto another todo
     */
    self.handleDrop = function (draggedItem, targetItem) {
      if (!draggedItem || !targetItem || draggedItem === targetItem) {
        return;
      }

      var draggedIndex = self.todos.indexOf(draggedItem);
      var targetIndex = self.todos.indexOf(targetItem);

      if (draggedIndex === -1 || targetIndex === -1) {
        return;
      }

      // Remove dragged item from array
      self.todos.splice(draggedIndex, 1);

      // Insert at new position
      self.todos.splice(targetIndex, 0, draggedItem);

      saveTodos();
    };

    /**
     * Check if todo can move up
     * Used to disable up button
     */
    self.canMoveUp = function (todo) {
      return self.todos.indexOf(todo) > 0;
    };

    /**
     * Check if todo can move down
     * Used to disable down button
     */
    self.canMoveDown = function (todo) {
      var index = self.todos.indexOf(todo);
      return index >= 0 && index < self.todos.length - 1;
    };

    /**
     * Handle add form submission: validate, add, and reset form/model state
     */
    self.onAddSubmit = function (form, newTodo) {
      if (!form || !newTodo) return null;

      if (!form.$valid) {
        // Let validation messages display; do not reset input values
        return null;
      }

      var created = self.addTodo(newTodo);
      if (created) {
        // Show success message for 2 seconds, this could be extended later to use a more robust notification system
        self.showSuccessMessage = true;
        $timeout(function () {
          self.showSuccessMessage = false;
        }, 2000);

        // Reset the input model while keeping same object reference
        newTodo.title = "";
        newTodo.description = "";

        // Reset form state for UX
        if (typeof form.$setPristine === "function") form.$setPristine();
        if (typeof form.$setUntouched === "function") form.$setUntouched();
        // Clear $submitted so inline errors hide until next submit
        if (Object.prototype.hasOwnProperty.call(form, "$submitted")) {
          form.$submitted = false;
        }
      }
      return created;
    };

    /**
     * Enter edit mode for todo
     * TodoEditController will handle the actual editing
     */
    self.editTodo = function (todo) {
      self.editing = todo;
    };

    /**
     * Handle save edit callback from TodoEditController
     */
    self.handleSaveEdit = function (editedValues) {
      if (self.editing) {
        self.editing.title = editedValues.title;
        self.editing.description = editedValues.description;
        self.editing = null;
        saveTodos();
        self.showSuccessEditedMessage = true;
        $timeout(function () {
          self.showSuccessEditedMessage = false;
        }, 2000);
      }
    };

    /**
     * Handle cancel edit callback from TodoEditController
     */
    self.handleCancelEdit = function () {
      self.editing = null;
    };

    /**
     * Check if route is active
     * Used for highlighting active filter link
     */
    self.isRouteActive = function (route) {
      return self.filter === route;
    };

    // Initialize on controller load
    loadTodos();
  },
]);
