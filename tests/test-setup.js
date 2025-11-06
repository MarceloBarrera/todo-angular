// import Angular & mocks into webpack test bundle and expose legacy helpers
import angular from "angular";
import "angular-route";
import "angular-mocks";

// Import all app modules to register them with Angular
import "../app/js/app.module.js";
import "../app/js/services/todoStorage.service.js";
import "../app/js/controllers/todos.controller.js";
import "../app/js/controllers/todoEdit.controller.js";
import "../app/js/filters/todoFilter.filter.js";
import "../app/js/directives/todoEdit.directive.js";
import "../app/js/directives/todoDraggable.directive.js";

// Expose legacy helpers historically used in Jasmine tests (module/inject)
if (typeof window !== "undefined" && angular && angular.mock) {
  window.angular = angular;
  window.module = angular.mock.module;
  window.inject = angular.mock.inject;
}
