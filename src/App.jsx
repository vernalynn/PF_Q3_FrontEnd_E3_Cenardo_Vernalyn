import { useState } from 'react';
import './index.css';

// Using the port found in launchSettings.json (5255 for http)
const API_BASE_URL = 'http://localhost:5255/api/todo';

function App() {
  // ADVANCED useState USE-CASE: A single, comprehensive state object.
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTaskInput: ''
  });

  // Helper to partially update state
  const updateState = (updates) => {
    setState((prevState) => ({ ...prevState, ...updates }));
  };

  // 1. READ: Manual Fetch (No useEffect allowed!)
  const loadTodos = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos. Ensure API is running.');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 2. CREATE
  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTaskInput.trim()) return;

    updateState({ isLoading: true, error: null });
    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false };
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      });

      if (!response.ok) throw new Error('Failed to create todo.');
      const createdTodo = await response.json();

      // Update local state without re-fetching everything
      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        isLoading: false
      });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 3. UPDATE
  const toggleCompletion = async (todo) => {
    updateState({ isLoading: true, error: null });
    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };
      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      });

      if (!response.ok) throw new Error('Failed to update todo.');

      const updatedTodos = state.todos.map((t) =>
        t.id === todo.id ? updatedTodo : t
      );
      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 4. DELETE (Final Challenge Activity)
  const deleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete todo.');

      const filteredTodos = state.todos.filter((t) => t.id !== id);
      updateState({ todos: filteredTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  return (
    <div className="app-container">
      <h1>Task Master</h1>

      <button 
        className="btn btn-primary" 
        onClick={loadTodos} 
        disabled={state.isLoading}
      >
        {state.isLoading ? (
          <>
            <div className="loading-spinner"></div>
            <span>Synchronizing...</span>
          </>
        ) : (
          'Load Data from API'
        )}
      </button>

      {state.error && <div className="error-msg">⚠️ {state.error}</div>}

      <form onSubmit={addTodo}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={state.newTaskInput}
          onChange={(e) => updateState({ newTaskInput: e.target.value })}
          disabled={state.isLoading}
        />
        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: 'auto', marginBottom: 0 }}
          disabled={state.isLoading || !state.newTaskInput.trim()}
        >
          Add
        </button>
      </form>

      <ul className="todo-list">
        {state.todos.length > 0 ? (
          state.todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <input
                type="checkbox"
                checked={todo.isCompleted}
                onChange={() => toggleCompletion(todo)}
                disabled={state.isLoading}
              />
              <span className={`todo-text ${todo.isCompleted ? 'completed' : ''}`}>
                {todo.task}
              </span>
              <button 
                className="btn btn-delete" 
                onClick={() => deleteTodo(todo.id)}
                disabled={state.isLoading}
                title="Delete task"
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 4h-3.5l-1-1h-5l-1 1H5v2h14V4zM6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12z"/>
                </svg>
              </button>
            </li>
          ))
        ) : (
          !state.isLoading && <li style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No tasks found. Click "Load Data" or add one!</li>
        )}
      </ul>

      {state.todos.length > 0 && !state.isLoading && (
        <div className="stats">
          {state.todos.filter(t => t.isCompleted).length} of {state.todos.length} tasks completed
        </div>
      )}
    </div>
  );
}

export default App;
