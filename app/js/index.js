// Application entry for webpack — imports angular and all application modules
import angular from "angular";
import "angular-route";

// Import the main module (exports the angular module instance)
import "./app.module.js";

// Import app pieces so they register against the module
import "./services/todoStorage.service.js";

import "./filters/todoFilter.filter.js";

import "./controllers/todos.controller.js";
import "./controllers/todoEdit.controller.js";

import "./directives/todoEdit.directive.js";
import "./directives/todoDraggable.directive.js";
import "./directives/filterNav.directive.js";
import "./directives/todoStats.directive.js";

// Export angular to make it available to other tooling if needed
export default angular;
