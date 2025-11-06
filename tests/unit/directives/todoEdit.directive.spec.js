describe("todoEdit Directive", function () {
  var $compile, $rootScope, $scope, $templateCache;

  beforeEach(angular.mock.module("todoApp"));

  beforeEach(inject(function (_$compile_, _$rootScope_, _$templateCache_) {
    $compile = _$compile_;
    $rootScope = _$rootScope_;
    $scope = $rootScope.$new();
    $templateCache = _$templateCache_;

    // Prevent unexpected GET requests from ngRoute during tests
    $templateCache.put("partials/todo.html", "");
  }));

  it("binds input to model via ng-model", function () {
    $scope.title = "Initial";
    var element = $compile(
      '<todo-edit model="title" on-press-enter="onEnter()" on-press-cancel="onCancel()"></todo-edit>'
    )($scope);
    $scope.$digest();

    var input = element.find("input");
    expect(input.length).toBe(1);
    expect(input.val()).toBe("Initial");

    // Change value and trigger input event
    input.val("Changed");
    input.triggerHandler("input");
    $scope.$digest();

    expect($scope.title).toBe("Changed");
  });

  it("calls onPressEnter when Enter is pressed and prevents default", function () {
    $scope.title = "Edit me";
    $scope.onEnter = jasmine.createSpy("onEnter");
    $scope.onCancel = jasmine.createSpy("onCancel");

    var element = $compile(
      '<todo-edit model="title" on-press-enter="onEnter()" on-press-cancel="onCancel()"></todo-edit>'
    )($scope);
    $scope.$digest();

    var inputEl = element.find("input");

    var evt = {
      type: "keydown",
      keyCode: 13,
      preventDefault: jasmine.createSpy("preventDefault"),
    };
    inputEl.triggerHandler(evt);

    expect($scope.onEnter).toHaveBeenCalled();
    expect($scope.onCancel).not.toHaveBeenCalled();
    expect(evt.preventDefault).toHaveBeenCalled();
  });

  it("calls onPressCancel when Esc is pressed and prevents default", function () {
    $scope.title = "Edit me";
    $scope.onEnter = jasmine.createSpy("onEnter");
    $scope.onCancel = jasmine.createSpy("onCancel");

    var element = $compile(
      '<todo-edit model="title" on-press-enter="onEnter()" on-press-cancel="onCancel()"></todo-edit>'
    )($scope);
    $scope.$digest();

    var inputEl = element.find("input");

    var evt = {
      type: "keydown",
      keyCode: 27,
      preventDefault: jasmine.createSpy("preventDefault"),
    };
    inputEl.triggerHandler(evt);

    expect($scope.onCancel).toHaveBeenCalled();
    expect($scope.onEnter).not.toHaveBeenCalled();
    expect(evt.preventDefault).toHaveBeenCalled();
  });

  it("renders placeholder when provided", function () {
    $scope.title = "";
    var element = $compile(
      '<todo-edit model="title" placeholder="Edit title..."></todo-edit>'
    )($scope);
    $scope.$digest();

    var input = element.find("input")[0];
    expect(input.getAttribute("placeholder")).toBe("Edit title...");
  });

  describe("autofocus behavior", function () {
    beforeEach(function () {
      jasmine.clock().install();
    });
    afterEach(function () {
      jasmine.clock().uninstall();
    });

    it('focuses input when autofocus="true"', function () {
      $scope.title = "";
      var element = $compile(
        '<todo-edit model="title" autofocus="true"></todo-edit>'
      )($scope);
      $scope.$digest();

      var input = element.find("input")[0];
      spyOn(input, "focus");

      // Fast-forward setTimeout(0)
      jasmine.clock().tick(1);

      expect(input.focus).toHaveBeenCalled();
    });

    it("does not focus when autofocus is false or absent", function () {
      $scope.title = "";
      var element = $compile('<todo-edit model="title"></todo-edit>')($scope);
      $scope.$digest();
      var input1 = element.find("input")[0];
      spyOn(input1, "focus");
      jasmine.clock().tick(1);
      expect(input1.focus).not.toHaveBeenCalled();

      // Explicit false
      var element2 = $compile(
        '<todo-edit model="title" autofocus="false"></todo-edit>'
      )($scope);
      $scope.$digest();
      var input2 = element2.find("input")[0];
      spyOn(input2, "focus");
      jasmine.clock().tick(1);
      expect(input2.focus).not.toHaveBeenCalled();
    });
  });
});
