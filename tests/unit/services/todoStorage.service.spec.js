/**
 * Unit tests for todoStorage service
 * Demonstrates testing a factory with localStorage
 */
describe("todoStorage Service", function () {
  var todoStorage, $window, mockStorage;

  beforeEach(function () {
    // Create mock localStorage
    mockStorage = {};
    spyOn(Storage.prototype, "getItem").and.callFake(function (key) {
      return mockStorage[key] || null;
    });
    spyOn(Storage.prototype, "setItem").and.callFake(function (key, value) {
      mockStorage[key] = value;
    });

    // Create mock $window
    $window = { localStorage: window.localStorage };

    angular.mock.module("todoApp");

    angular.mock.inject(function (_todoStorage_) {
      todoStorage = _todoStorage_;
    });
  });

  beforeEach(function () {
    mockStorage = {};
  });

  describe("getTodos()", function () {
    it("should return empty array when localStorage is empty", function () {
      var todos = todoStorage.getTodos();
      expect(todos).toEqual([]);
    });

    it("should return todos from localStorage", function () {
      var testTodos = [
        { id: "1", title: "Test 1", completed: false },
        { id: "2", title: "Test 2", completed: true },
      ];
      mockStorage["todoApp.todos"] = JSON.stringify(testTodos);

      var todos = todoStorage.getTodos();
      expect(todos).toEqual(testTodos);
      expect(todos.length).toBe(2);
    });

    it("should handle JSON parse errors gracefully", function () {
      mockStorage["todoApp.todos"] = "invalid json";
      var todos = todoStorage.getTodos();
      expect(todos).toEqual([]);
    });
  });

  describe("saveTodos()", function () {
    it("should save todos to localStorage", function () {
      var testTodos = [{ id: "1", title: "Test", completed: false }];

      todoStorage.saveTodos(testTodos);
      var saved = JSON.parse(mockStorage["todoApp.todos"]);
      expect(saved).toEqual(testTodos);
    });

    it("should overwrite existing todos", function () {
      var todos1 = [{ id: "1", title: "Test 1", completed: false }];
      var todos2 = [{ id: "2", title: "Test 2", completed: true }];

      todoStorage.saveTodos(todos1);
      todoStorage.saveTodos(todos2);

      var saved = JSON.parse(mockStorage["todoApp.todos"]);
      expect(saved).toEqual(todos2);
      expect(saved.length).toBe(1);
    });
  });

  describe("generateId()", function () {
    it("should generate unique IDs", function () {
      var id1 = todoStorage.generateId();
      var id2 = todoStorage.generateId();

      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toEqual(id2);
    });

    it("should generate string IDs", function () {
      var id = todoStorage.generateId();
      expect(typeof id).toBe("string");
    });
  });
});
