/**
 * Todo edit directive with isolate scope and link function
 * Demonstrates: custom directive, isolate scope, DOM manipulation via link function
 */
"use strict";

import todoApp from "../app.module.js";

/**
 * Todo edit directive
 * Usage: <todo-edit model="item.title" on-press-enter="saveCallback()" on-press-cancel="cancelCallback()" placeholder="Edit title..." autofocus="true"></todo-edit>
 */
todoApp.directive("todoEdit", [
  function () {
    return {
      restrict: "E",
      scope: {
        // Isolate scope
        model: "=",
        onPressEnter: "&",
        onPressCancel: "&",
        placeholder: "@?", // @ for one-way string binding and optional
        autofocus: "@?", // @ for string binding (will be "true" or "false")
      },
      template:
        '<input type="text" ng-model="model" class="edit-input" ng-keydown="handleKeydown($event)" placeholder="{{ placeholder }}" />',
      link: function (scope, element, attrs) {
        // Link function demonstrates DOM manipulation
        // Focus the input when directive is loaded (if autofocus is true)
        var shouldAutoFocus =
          scope.autofocus === "true" || scope.autofocus === true;
        if (shouldAutoFocus) {
          var input = element.find("input")[0];
          if (input) {
            // Use setTimeout to ensure DOM is ready
            setTimeout(function () {
              input.focus();
            }, 0);
          }
        }

        // Handle keyboard events in link function
        scope.handleKeydown = function (event) {
          if (event.keyCode === 13) {
            // Enter key
            event.preventDefault();
            scope.onPressEnter();
          } else if (event.keyCode === 27) {
            // Esc key
            event.preventDefault();
            scope.onPressCancel();
          }
        };
      },
    };
  },
]);
