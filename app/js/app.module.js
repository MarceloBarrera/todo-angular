/**
 * Main AngularJS module
 * Demonstrates: module declaration, ngRoute configuration, DI annotations
 */
"use strict";

import angular from "angular";
import "angular-route";

// Main module with ngRoute dependency
// Using array syntax for safe minification
const todoApp = angular.module("todoApp", ["ngRoute"]);

// Route configuration - demonstrates small routing implementation
todoApp.config([
  "$routeProvider",
  "$locationProvider",
  function ($routeProvider, $locationProvider) {
    // Disable hashbang mode - use simple hash (#/) instead of hashbang (#!/)
    $locationProvider.hashPrefix("");

    $routeProvider
      .when("/", {
        templateUrl: "partials/todo.html",
        controller: "TodosController",
        controllerAs: "todosCtrl",
        resolve: {
          filter: function () {
            return "all";
          },
        },
      })
      .when("/active", {
        templateUrl: "partials/todo.html",
        controller: "TodosController",
        controllerAs: "todosCtrl",
        resolve: {
          filter: function () {
            return "active";
          },
        },
      })
      .when("/completed", {
        templateUrl: "partials/todo.html",
        controller: "TodosController",
        controllerAs: "todosCtrl",
        resolve: {
          filter: function () {
            return "completed";
          },
        },
      })
      .otherwise({
        redirectTo: "/",
      });
  },
]);

export default todoApp;
