describe("TodoEditController", function () {
  var $controller, todoEditCtrl;
  var mockTodo = {
    title: "Original Title",
    description: "Original Description",
  };

  beforeEach(function () {
    angular.mock.module("todoApp");
  });

  beforeEach(function () {
    angular.mock.inject(function (_$controller_) {
      $controller = _$controller_;
      todoEditCtrl = $controller("TodoEditController", {});
    });
  });

  describe("init()", function () {
    it("should initialize editedTitle and editedDescription", function () {
      var onSaveSpy = jasmine.createSpy("onSave");
      var onCancelSpy = jasmine.createSpy("onCancel");

      todoEditCtrl.init(mockTodo, onSaveSpy, onCancelSpy);

      expect(todoEditCtrl.editedTitle).toBe("Original Title");
      expect(todoEditCtrl.editedDescription).toBe("Original Description");
      expect(todoEditCtrl.onSave).toBe(onSaveSpy);
      expect(todoEditCtrl.onCancel).toBe(onCancelSpy);
    });
  });

  describe("save()", function () {
    it("should call onSave callback with trimmed values", function () {
      var onSaveSpy = jasmine.createSpy("onSave");
      todoEditCtrl.init(mockTodo, onSaveSpy, null);

      todoEditCtrl.editedTitle = "  New Title  ";
      todoEditCtrl.editedDescription = "  New Description  ";
      todoEditCtrl.save();

      expect(onSaveSpy).toHaveBeenCalledWith({
        title: "New Title",
        description: "New Description",
      });
    });

    it("should not call onSave if title is empty", function () {
      var onSaveSpy = jasmine.createSpy("onSave");
      todoEditCtrl.init(mockTodo, onSaveSpy, null);

      todoEditCtrl.editedTitle = "   ";
      todoEditCtrl.editedDescription = "Some Description";
      todoEditCtrl.save();

      expect(onSaveSpy).not.toHaveBeenCalled();
    });
  });

  describe("cancel()", function () {
    it("should call onCancel callback", function () {
      var onCancelSpy = jasmine.createSpy("onCancel");
      todoEditCtrl.init(mockTodo, null, onCancelSpy);

      todoEditCtrl.cancel();

      expect(onCancelSpy).toHaveBeenCalled();
    });
  });

  describe("canSave()", function () {
    it("should return true if editedTitle is non-empty after trimming", function () {
      todoEditCtrl.editedTitle = "  Valid Title  ";
      expect(todoEditCtrl.canSave()).toBe(true);
    });

    it("should return false if editedTitle is empty after trimming", function () {
      todoEditCtrl.editedTitle = "   ";
      expect(todoEditCtrl.canSave()).toBe(false);
    });
  });
});
