/**
 * Controller for editing a single todo item
 * Demonstrates: item-level controller, isolated editing state, parent-child communication via callbacks
 */
"use strict";

import todoApp from "../app.module.js";

todoApp.controller("TodoEditController", [
  function () {
    var self = this;

    // Temporary edit values
    self.editedTitle = "";
    self.editedDescription = "";

    // Callback references (set by parent via ng-init)
    self.onSave = null;
    self.onCancel = null;

    /**
     * Initialize edit mode with current todo values and callbacks
     */
    self.init = function (todo, onSaveCallback, onCancelCallback) {
      self.editedTitle = todo.title;
      self.editedDescription = todo.description || "";
      self.onSave = onSaveCallback;
      self.onCancel = onCancelCallback;
    };

    /**
     * Save edited values back to the todo
     */
    self.save = function () {
      var trimmedTitle = self.editedTitle.trim();

      if (!trimmedTitle) {
        return; // Don't save if title is empty
      }

      // Call parent callback directly
      if (typeof self.onSave === "function") {
        self.onSave({
          title: trimmedTitle,
          description: self.editedDescription.trim(),
        });
      }
    };

    /**
     * Cancel edit and notify parent
     */
    self.cancel = function () {
      // Call parent callback directly
      if (typeof self.onCancel === "function") {
        self.onCancel();
      }
    };

    /**
     * Validate if save is allowed
     */
    self.canSave = function () {
      return self.editedTitle && self.editedTitle.trim().length > 0;
    };
  },
]);
