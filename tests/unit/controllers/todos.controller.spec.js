/**
 * Unit tests for TodosController
 * Demonstrates testing controller with $scope and mocked services
 */
describe("TodosController", function () {
  var $scope, $controller, todoStorage, controller;

  beforeEach(function () {
    angular.mock.module("todoApp");

    // Mock todoStorage service
    todoStorage = {
      getTodos: jasmine.createSpy("getTodos").and.returnValue([]),
      saveTodos: jasmine.createSpy("saveTodos"),
      generateId: jasmine
        .createSpy("generateId")
        .and.returnValue("test-id-123"),
    };

    angular.mock.inject(function ($rootScope, _$controller_) {
      $scope = $rootScope.$new();
      $controller = _$controller_;
    });
  });

  beforeEach(function () {
    controller = $controller("TodosController", {
      $scope: $scope,
      todoStorage: todoStorage,
      filter: "all", // Mock the resolved filter
    });
  });

  describe("Initialization", function () {
    it("should load todos from storage", function () {
      expect(todoStorage.getTodos).toHaveBeenCalled();
    });

    it("should initialize with empty todos", function () {
      expect(controller.todos).toEqual([]);
    });
  });

  describe("addTodo()", function () {
    it("should add todo with valid title", function () {
      var todoData = { title: "Test Task", description: "Test Desc" };
      var result = controller.addTodo(todoData);

      expect(controller.todos.length).toBe(1);
      expect(controller.todos[0].title).toBe("Test Task");
      expect(controller.todos[0].description).toBe("Test Desc");
      expect(result).toBeDefined();
      expect(result.title).toBe("Test Task");
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });

    it("should not add todo with empty title", function () {
      var todoData = { title: "   ", description: "Test" };
      var result = controller.addTodo(todoData);

      expect(controller.todos.length).toBe(0);
      expect(result).toBeNull();
      expect(todoStorage.saveTodos).not.toHaveBeenCalled();
    });

    it("should not add todo without parameter", function () {
      var result = controller.addTodo();

      expect(controller.todos.length).toBe(0);
      expect(result).toBeNull();
      expect(todoStorage.saveTodos).not.toHaveBeenCalled();
    });

    it("should generate ID for new todo", function () {
      var todoData = { title: "Test", description: "" };
      controller.addTodo(todoData);

      expect(todoStorage.generateId).toHaveBeenCalled();
      expect(controller.todos[0].id).toBeDefined();
    });
  });

  describe("onAddSubmit()", function () {
    function makeForm(valid, submitted) {
      return {
        $valid: !!valid,
        $submitted: !!submitted,
        $setPristine: jasmine.createSpy("$setPristine"),
        $setUntouched: jasmine.createSpy("$setUntouched"),
      };
    }

    it("should not add or reset when form is invalid", function () {
      var form = makeForm(false, true);
      var newTodo = { title: "", description: "Keep this text" };

      var result = controller.onAddSubmit(form, newTodo);

      expect(result).toBeNull();
      expect(controller.todos.length).toBe(0);
      // Model should be preserved
      expect(newTodo.description).toBe("Keep this text");
      // No form reset calls
      expect(form.$setPristine).not.toHaveBeenCalled();
      expect(form.$setUntouched).not.toHaveBeenCalled();
      // Submitted flag should remain true (controller clears it only on success)
      expect(form.$submitted).toBe(true);
      expect(todoStorage.saveTodos).not.toHaveBeenCalled();
    });

    it("should add and reset model and form when valid", function () {
      var form = makeForm(true, true);
      var newTodo = { title: "Task", description: "Desc" };

      var result = controller.onAddSubmit(form, newTodo);

      expect(result).toBeDefined();
      expect(controller.todos.length).toBe(1);
      expect(controller.todos[0].title).toBe("Task");
      expect(todoStorage.saveTodos).toHaveBeenCalled();

      // Model fields cleared in-place
      expect(newTodo.title).toBe("");
      expect(newTodo.description).toBe("");

      // Form reset calls executed
      expect(form.$setPristine).toHaveBeenCalled();
      expect(form.$setUntouched).toHaveBeenCalled();
      // Submitted flag cleared to hide validation messages post-success
      expect(form.$submitted).toBe(false);
    });

    it("should return null if called without form or model", function () {
      expect(controller.onAddSubmit(null, {})).toBeNull();
      expect(controller.onAddSubmit({}, null)).toBeNull();
    });
  });

  describe("toggleComplete()", function () {
    it("should persist checked state set by ng-model (true)", function () {
      var todo = { id: "1", title: "Test", completed: false };
      controller.todos = [todo];

      // Simulate checkbox being checked: ng-model updates the model first
      todo.completed = true;
      controller.toggleComplete(todo);

      expect(todo.completed).toBe(true);
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });

    it("should persist unchecked state set by ng-model (false)", function () {
      var todo = { id: "1", title: "Test", completed: true };
      controller.todos = [todo];

      // Simulate checkbox being unchecked: ng-model updates the model first
      todo.completed = false;
      controller.toggleComplete(todo);

      expect(todo.completed).toBe(false);
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });
  });

  describe("deleteTodo()", function () {
    it("should remove todo from list", function () {
      var todo1 = { id: "1", title: "Test 1" };
      var todo2 = { id: "2", title: "Test 2" };
      controller.todos = [todo1, todo2];

      controller.deleteTodo(todo1);

      expect(controller.todos.length).toBe(1);
      expect(controller.todos[0]).toBe(todo2);
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });
  });

  describe("moveTodo()", function () {
    beforeEach(function () {
      controller.todos = [
        { id: "1", title: "Task 1" },
        { id: "2", title: "Task 2" },
        { id: "3", title: "Task 3" },
      ];
    });

    it("should move todo up", function () {
      var todo = controller.todos[1];
      controller.moveTodo(todo, "up");

      expect(controller.todos[0]).toBe(todo);
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });

    it("should move todo down", function () {
      var todo = controller.todos[1];
      controller.moveTodo(todo, "down");

      expect(controller.todos[2]).toBe(todo);
      expect(todoStorage.saveTodos).toHaveBeenCalled();
    });

    it("should not move first item up", function () {
      var todo = controller.todos[0];
      var originalOrder = controller.todos.slice();
      controller.moveTodo(todo, "up");

      expect(controller.todos).toEqual(originalOrder);
    });

    it("should not move last item down", function () {
      var todo = controller.todos[2];
      var originalOrder = controller.todos.slice();
      controller.moveTodo(todo, "down");

      expect(controller.todos).toEqual(originalOrder);
    });
  });

  describe("canMoveUp() and canMoveDown()", function () {
    beforeEach(function () {
      controller.todos = [
        { id: "1", title: "Task 1" },
        { id: "2", title: "Task 2" },
        { id: "3", title: "Task 3" },
      ];
    });

    it("should return false for first item move up", function () {
      expect(controller.canMoveUp(controller.todos[0])).toBe(false);
    });

    it("should return true for items after first", function () {
      expect(controller.canMoveUp(controller.todos[1])).toBe(true);
      expect(controller.canMoveUp(controller.todos[2])).toBe(true);
    });

    it("should return false for last item move down", function () {
      expect(controller.canMoveDown(controller.todos[2])).toBe(false);
    });

    it("should return true for items before last", function () {
      expect(controller.canMoveDown(controller.todos[0])).toBe(true);
      expect(controller.canMoveDown(controller.todos[1])).toBe(true);
    });
  });
});
