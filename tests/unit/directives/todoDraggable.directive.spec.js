describe("todoDraggable and todoDropTarget Directives", function () {
  var $compile, $rootScope, $scope, $templateCache;

  beforeEach(angular.mock.module("todoApp"));

  beforeEach(inject(function (_$compile_, _$rootScope_, _$templateCache_) {
    $compile = _$compile_;
    $rootScope = _$rootScope_;
    $scope = $rootScope.$new();
    $templateCache = _$templateCache_;

    // Prevent unexpected route template GETs from ngRoute during tests
    $templateCache.put("partials/todo.html", "");
  }));

  function createDragEvent(type, dataTransferOverrides) {
    var ev = new Event(type, { bubbles: true, cancelable: true });
    // Provide a basic dataTransfer mock compatible with our directive
    ev.dataTransfer = Object.assign(
      {
        setData: jasmine.createSpy("setData"),
        getData: jasmine.createSpy("getData").and.returnValue(null),
        effectAllowed: "",
        dropEffect: "",
      },
      dataTransferOverrides || {}
    );
    return ev;
  }

  describe("todoDraggable", function () {
    it("should make the element draggable", function () {
      var template = '<div todo-draggable="todo"></div>';
      var element = $compile(template)($scope);
      $scope.$digest();

      expect(element.attr("draggable")).toBe("true");
    });

    it("should set dragged item, class, and dataTransfer on dragstart; clear on dragend", function () {
      // Arrange scope with a todo, index, and parent controller alias
      $scope.todo = { id: 1, title: "Test" };
      $scope.$index = 3; // ng-repeat index typically provided by Angular
      $scope.todosCtrl = { draggedItem: null };
      var template = '<div id="drag" todo-draggable="todo"></div>';
      var element = $compile(template)($scope);
      $scope.$digest();

      var el = element[0];
      var dragstart = createDragEvent("dragstart");

      // Act: dragstart
      el.dispatchEvent(dragstart);

      // Assert dragstart effects
      expect(el.classList.contains("dragging")).toBe(true);
      expect(dragstart.dataTransfer.effectAllowed).toBe("move");
      expect(dragstart.dataTransfer.setData).toHaveBeenCalledWith(
        "text/plain",
        $scope.$index
      );
      expect($scope.todosCtrl.draggedItem).toBe($scope.todo);

      // Act: dragend
      var dragend = new Event("dragend", { bubbles: true, cancelable: true });
      el.dispatchEvent(dragend);

      // Assert dragend effects
      expect(el.classList.contains("dragging")).toBe(false);
      expect($scope.todosCtrl.draggedItem).toBeNull();
    });
  });

  describe("todoDropTarget", function () {
    it("should prevent default on dragover, set dropEffect, and add class", function () {
      $scope.todo = { id: 2, title: "Target" };
      var template =
        '<div id="drop" todo-drop-target="todo" on-drop="onDrop(draggedItem, targetItem)"></div>';
      var element = $compile(template)($scope);
      $scope.$digest();

      var el = element[0];
      var dragover = createDragEvent("dragover");

      // Act
      el.dispatchEvent(dragover);

      // Assert
      expect(dragover.defaultPrevented).toBe(true);
      expect(dragover.dataTransfer.dropEffect).toBe("move");
      expect(el.classList.contains("drag-over")).toBe(true);
    });

    it("should add/remove drag-over class on enter/leave", function () {
      $scope.todo = { id: 2 };
      var template =
        '<div todo-drop-target="todo" on-drop="onDrop(draggedItem, targetItem)"></div>';
      var element = $compile(template)($scope);
      $scope.$digest();

      var el = element[0];

      el.dispatchEvent(new Event("dragenter", { bubbles: true }));
      expect(el.classList.contains("drag-over")).toBe(true);

      el.dispatchEvent(new Event("dragleave", { bubbles: true }));
      expect(el.classList.contains("drag-over")).toBe(false);
    });

    it("should call onDrop with dragged and target items and remove class on drop", function () {
      // Arrange target element
      var target = { id: 2, title: "Target" };
      $scope.todo = target;
      // Provide a todosCtrl with a dragged item (as per directive contract)
      var dragged = { id: 1, title: "Dragged" };
      $scope.todosCtrl = { draggedItem: dragged };
      $scope.onDrop = jasmine.createSpy("onDrop");

      var template =
        '<div todo-drop-target="todo" on-drop="onDrop(draggedItem, targetItem)"></div>';
      var element = $compile(template)($scope);
      $scope.$digest();

      var el = element[0];
      // Add the class first to ensure it is removed by drop handler
      el.classList.add("drag-over");

      var drop = createDragEvent("drop");
      // Spy on stopPropagation
      drop.stopPropagation = jasmine.createSpy("stopPropagation");

      // Act
      el.dispatchEvent(drop);

      // Assert callback and class removal
      expect(drop.stopPropagation).toHaveBeenCalled();
      expect($scope.onDrop).toHaveBeenCalledWith(dragged, target);
      expect(el.classList.contains("drag-over")).toBe(false);
    });
  });
});
