/**
 * Filter navigation directive
 * Demonstrates: isolate scope with array binding, ng-repeat in directive template
 * Usage: <filter-nav filters="filterOptions" current-filter="todosCtrl.filter"></filter-nav>
 */
"use strict";

import todoApp from "../app.module.js";

/**
 * filterNav directive
 * Accepts an array of filter objects with { name, path, label }
 * Highlights the active filter based on current-filter binding
 */
todoApp.directive("filterNav", [
  function () {
    return {
      restrict: "E",
      scope: {
        filters: "=", // Array of filter objects
        currentFilter: "=", // Current active filter
      },
      template: `
        <nav class="filter-nav">
          <a 
            ng-repeat="filter in filters" 
            ng-href="{{ filter.path }}" 
            ng-class="{ active: currentFilter === filter.name }"
          >
            {{ filter.label }}
          </a>
        </nav>
      `,
    };
  },
]);
