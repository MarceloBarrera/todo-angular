/**
 * Drag and drop directives for todo reordering
 * Demonstrates: HTML5 drag & drop API with AngularJS directives
 */
"use strict";

import todoApp from "../app.module.js";

/**
 * todoDraggable directive - makes an element draggable
 * Usage: <div todo-draggable="todo" on-drag-start="callback(item)">
 */
todoApp.directive("todoDraggable", [
  function () {
    return {
      restrict: "A",
      link: function (scope, element, attrs) {
        // Get todo item from attribute
        var getTodoItem = function () {
          return scope.$eval(attrs.todoDraggable);
        };
        var el = element[0];

        // Make element draggable
        el.draggable = true;

        // Handle drag start
        el.addEventListener("dragstart", function (e) {
          var todoItem = getTodoItem();

          // Set visual feedback
          el.classList.add("dragging");
          e.dataTransfer.effectAllowed = "move";

          // Store the dragged item index
          e.dataTransfer.setData("text/plain", scope.$index);

          // Store reference to dragged item in scope
          if (scope.todosCtrl) {
            scope.todosCtrl.draggedItem = todoItem;
          }
        });

        // Handle drag end
        el.addEventListener("dragend", function (e) {
          el.classList.remove("dragging");

          // Clear reference
          if (scope.todosCtrl) {
            scope.todosCtrl.draggedItem = null;
          }
        });

        // Cleanup on destroy
        scope.$on("$destroy", function () {
          el.draggable = false;
        });
      },
    };
  },
]);

/**
 * todoDropTarget directive - makes an element a drop target
 * Usage: <div todo-drop-target on-drop="callback(draggedItem, targetItem)">
 */
todoApp.directive("todoDropTarget", [
  function () {
    return {
      restrict: "A",
      link: function (scope, element, attrs) {
        // Get todo item from attribute
        var getTodoItem = function () {
          return scope.$eval(attrs.todoDropTarget);
        };
        var el = element[0];

        // Handle drag over
        el.addEventListener("dragover", function (e) {
          if (e.preventDefault) {
            e.preventDefault(); // Allows drop
          }

          e.dataTransfer.dropEffect = "move";
          el.classList.add("drag-over");
          return false;
        });

        // Handle drag enter
        el.addEventListener("dragenter", function (e) {
          el.classList.add("drag-over");
        });

        // Handle drag leave
        el.addEventListener("dragleave", function (e) {
          el.classList.remove("drag-over");
        });

        // Handle drop
        el.addEventListener("drop", function (e) {
          if (e.stopPropagation) {
            e.stopPropagation(); // Stops browser from redirecting
          }

          el.classList.remove("drag-over");

          var targetItem = getTodoItem();
          var draggedItem = scope.todosCtrl
            ? scope.todosCtrl.draggedItem
            : null;

          if (draggedItem && targetItem) {
            scope.$apply(function () {
              // Call the onDrop expression from attrs
              if (attrs.onDrop) {
                scope.$eval(attrs.onDrop, {
                  draggedItem: draggedItem,
                  targetItem: targetItem,
                });
              }
            });
          }

          return false;
        });

        // Cleanup
        scope.$on("$destroy", function () {
          el.classList.remove("drag-over");
        });
      },
    };
  },
]);
