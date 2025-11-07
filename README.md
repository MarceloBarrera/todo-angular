# AngularJS 1.x TODO App

A classic TODO application built with AngularJS 1.x demonstrating legacy patterns, controllers with `$scope`, custom directives, localStorage persistence, and unit testing.

## Features

- ✓ Add task (title required; optional description)
- ✓ Modify task with in-place editing
- ✓ Reorder tasks with up/down arrow buttons
- ✓ Reorder tasks with drag and drop functionality
- ✓ Delete task
- ✓ Mark completed / not completed
- ✓ Filter view: All, Active, Completed
- ✓ Persistence via localStorage
- ✓ URL routing for filter state
- ✓ Form validation and keyboard support (Enter to save, Esc to cancel)

## Getting Started

### Prerequisites

- Node.js and npm

### Installation

```bash
# Install all dependencies (includes AngularJS from npm)
npm install
```

### Running the Application

```bash
# Start development server
npm start

# Open browser to http://localhost:8080
```

### Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once (CI mode)
npm run test:ci
```

## Architecture & Legacy Patterns

### Why AngularJS 1.x?

This app demonstrates comfort working with legacy AngularJS patterns that are still prevalent in many production applications. Understanding these patterns is crucial for maintaining and refactoring legacy codebases.

### Project Structure

```
app/
├── js/
│   ├── app.module.js                 # Main module with ngRoute
│   ├── index.js                      # Webpack entry point
│   ├── services/
│   │   └── todoStorage.service.js    # localStorage factory
│   ├── controllers/
│   │   ├── todos.controller.js       # Main controller ($scope + controllerAs)
│   │   └── todoEdit.controller.js    # Edit controller with callback pattern
│   ├── directives/
│   │   ├── todoEdit.directive.js     # Isolate scope + link function
│   │   ├── todoStats.directive.js    # Stats directive with $scope events
│   │   ├── filterNav.directive.js    # Reusable filter navigation
│   │   └── todoDraggable.directive.js # Drag & drop functionality
│   └── filters/
│       └── todoFilter.filter.js      # Filter by status
├── css/
│   └── main.css                       # Main styles
├── partials/
│   └── todo.html                      # Main view template
└── index.html                         # Entry point
tests/
├── karma.conf.js                      # Test configuration
└── unit/                              # Unit tests
```

### Key Architectural Decisions

#### 1. Module Declaration

**File:** `app.module.js`

```javascript
angular.module("todoApp", ["ngRoute"]);
```

- Uses AngularJS module system (pre-ES6)
- Explicitly declares dependencies
- Works with dependency injection

#### 2. Controllers with $scope and controllerAs

**File:** `controllers/todos.controller.js`

**Why $scope?**

- Required pattern in AngularJS 1.x
- Used for event communication ($scope.$emit)
- Enables listening to lifecycle events

**Why controllerAs?**

- Cleaner syntax in templates (todosCtrl.todos vs todos)
- Avoids scope pollution
- More maintainable code

**Key aspects:**

- Uses `controllerAs: 'todosCtrl'` syntax
- Stores data on `self` (controller instance)
- Uses `$scope` for events and communication
- Uses route `resolve` to inject filter value (no watching needed)

**Example:**

```javascript
.controller('TodosController', ['$scope', '$timeout', 'todoStorage', 'filter',
  function($scope, $timeout, todoStorage, filter) {
    var self = this;

    // Data on controller instance
    self.todos = [];
    self.filter = filter; // From route resolve

    // Events via $scope
    $scope.$emit('todoChanged', 'added', todo);
  }
]);
```

#### 3. Dependency Injection Annotations

**Why array notation?**

```javascript
[
  "$scope",
  "$timeout",
  "todoStorage",
  "filter",
  function ($scope, $timeout, todoStorage, filter) {},
];
```

- **Minification-safe**: AngularJS matches dependencies by name (or by index with annotations)
- **Required for production**: Minifiers rename variables, breaking DI
- **Best practice**: Always annotate for production builds

#### 4. Factory Pattern for localStorage

**File:** `services/todoStorage.service.js`

```javascript
.factory('todoStorage', ['$window', function($window) {
  return {
    getTodos: function() { /* ... */ },
    saveTodos: function(todos) { /* ... */ }
  };
}]);
```

**Why factory over service?**

- More flexible: can return any value
- Better for complex object creation
- Common pattern for data services
- Allows initialization logic

#### 5. Modern Build Setup with Webpack

**File:** `webpack.config.js`

**Key Features:**

```javascript
module: {
  rules: [
    {
      test: /\.css$/i,
      use: ["style-loader", "css-loader"],
    },
  ];
}
```

**Benefits:**

- ES6 imports instead of script tags
- Component-specific CSS files
- Automatic bundling and minification
- Development server with hot reload
- Production builds with content hashing

**Component CSS Pattern:**

```javascript
// In directive file
import "./todoStats.directive.css";
```

- Styles co-located with components
- Webpack bundles CSS automatically
- Cleaner main.css file
- Better maintainability

#### 6. Custom Directives

**A. todoEdit Directive - Isolate Scope with Link Function**

**File:** `directives/todoEdit.directive.js`

```javascript
.directive('todoEdit', function() {
  return {
    restrict: 'E',
    scope: {
      model: '=',              // Two-way binding
      onPressEnter: '&',       // Expression binding
      onPressCancel: '&'
    },
    link: function(scope, element, attrs) {
      // Auto-focus and key handling
      var input = element.find('input')[0];
      input.focus();

      element.on('keydown', function(e) {
        if (e.key === 'Enter') scope.onPressEnter();
        if (e.key === 'Escape') scope.onPressCancel();
      });
    }
  };
});
```

**Isolate Scope Benefits:**

- **Encapsulation**: Prevents scope pollution
- **Reusability**: Self-contained, no parent dependencies
- **Clear interface**: Explicit bindings contract
- **Testability**: Easier to unit test

**B. todoStats Directive - Shared Scope with Controller**

**File:** `directives/todoStats.directive.js`

```javascript
.directive('todoStats', function() {
  return {
    scope: false,  // Inherit parent scope to receive events
    controller: 'TodoStatsController',
    controllerAs: 'stats',
    template: '...'
  };
});

.controller('TodoStatsController', ['$scope', 'todoStorage',
  function($scope, todoStorage) {
    var self = this;

    // Listen for events from parent controller
    $scope.$on('todoChanged', function(event, eventType, todo) {
      updateStats();
    });
  }
]);
```

**Why `scope: false`?**

- Inherits parent scope to receive `$scope.$emit` events
- Demonstrates parent-child scope communication
- Shows proper event-driven architecture

**C. filterNav Directive - Reusable Navigation**

**File:** `directives/filterNav.directive.js`

```javascript
.directive('filterNav', function() {
  return {
    restrict: 'E',
    scope: {
      filters: '=',
      currentFilter: '='
    },
    template: '...'
  };
});
```

**D. todoDraggable Directive - Drag & Drop**

**File:** `directives/todoDraggable.directive.js`

Implements HTML5 drag and drop for reordering todos.

#### 7. Link Function for DOM Manipulation

**File:** `directives/todoEdit.directive.js`

```javascript
link: function(scope, element, attrs) {
  // Auto-focus input on edit
  var input = element.find('input')[0];
  setTimeout(function() {
    input.focus();
    input.select();
  }, 0);

  // Keyboard event handling
  element.on('keydown', function(e) {
    if (e.key === 'Enter') scope.onPressEnter();
    if (e.key === 'Escape') scope.onPressCancel();
  });
}
```

**Why link function?**

- Direct DOM manipulation
- Event listeners (Enter/Esc keys)
- Focus management
- DOM querying and manipulation

#### 8. Routing with ngRoute and Resolve

**File:** `app.module.js`

```javascript
.config(['$routeProvider', function($routeProvider) {
  $routeProvider
    .when('/', {
      templateUrl: 'partials/todo.html',
      controller: 'TodosController',
      controllerAs: 'todosCtrl',
      resolve: {
        filter: function() {
          return 'all';
        }
      }
    })
    .when('/active', {
      resolve: { filter: function() { return 'active'; } }
    })
    .when('/completed', {
      resolve: { filter: function() { return 'completed'; } }
    });
}]);
```

**Benefits:**

- Deep linkable states
- Browser history support
- Clean URLs for filters
- Shareable links

**Route Resolve Pattern:**

- Inject resolved values directly into controller
- No need for `$location` watching
- Cleaner, more declarative code
- Controller gets filter value as dependency

#### 9. Event-Driven Communication

**Pattern: $scope.$emit and $scope.$on**

**Parent Controller (TodosController):**

```javascript
// Emit events upward
$scope.$emit("todoChanged", "added", todo);
$scope.$emit("todosLoaded");
```

**Child Directive (TodoStatsController):**

```javascript
// Listen for events from parent
$scope.$on("todoChanged", function (event, eventType, todo) {
  updateStats();
});
```

**Benefits:**

- Decoupled components
- Clear communication pattern
- Easy to test
- Demonstrates proper $scope usage

#### 10. Why Multiple Controllers?

- **TodosController**: Manages overall state, CRUD operations, routing
- **TodoEditController**: Handles edit flow with callback pattern
- **TodoStatsController**: Manages statistics display with event listening

**Benefits:**

- Separation of concerns
- Demonstrates multiple controller usage
- Shows parent-child communication via events and callbacks
- Easier to test individually

### Testing Strategy

#### Test Coverage

1. **Service Tests** (`todoStorage.service.spec.js`)

   - localStorage persistence
   - Error handling
   - ID generation

2. **Controller Tests** (`todos.controller.spec.js`)

   - CRUD operations
   - Validation logic
   - Reordering
   - Edit flow
   - Event emission

3. **Directive Tests** (`todoEdit.directive.spec.js`, `todoDraggable.directive.spec.js`)
   - Isolate scope bindings
   - Callback handling
   - Drag and drop functionality

#### Testing Philosophy

- Mock external dependencies (localStorage)
- Test controller logic in isolation
- Verify directive structure and bindings
- Use Jasmine's spies for callbacks

### Data Persistence

**localStorage Strategy:**

- Automatically saves on every mutation
- Loads on controller initialization
- Graceful error handling for parse failures
- JSON serialization/deserialization

**Storage key:** `todoApp.todos`

### Form Validation

- Title required (HTML5 `required` attribute)
- Custom validation messages
- Keyboard-friendly (Enter to submit, Esc to cancel)
- In-place editing with validation

## Usage

### Adding a Task

1. Enter task title in input field
2. Optionally add description
3. Press Enter or click "Add Task"
4. Task appears in list

### Editing a Task

1. Click "Edit" button on any task
2. Modify title and description
3. Press Enter to save or Esc to cancel

### Reordering Tasks

1. Use ↑ (up) button to move task up
2. Use ↓ (down) button to move task down
3. Buttons disable at list boundaries
4. Drag and drop reordering

### Filtering Tasks

- Click "All" to show all tasks
- Click "Active" to show incomplete tasks
- Click "Completed" to show completed tasks

### Toggling Completion

- Check/uncheck the checkbox
- Completed tasks appear faded

## Browser Compatibility

- Modern browsers with localStorage support
- Chrome, Firefox, Safari, Edge

## Future Enhancements

- Categories/tags
- Due dates
- Export/import functionality
- Backend synchronization

## License

MIT
