import React, { useState } from 'react';
import './App.css';

// Path to the ringtone file placed in the 'public' folder
const RINGTONE_PATH = '/alarm.mp3'; 

// Function to set a browser-based alarm with sound
const setTaskAlarm = (taskText, dueTime, setAlarmModal) => {
  const now = new Date();
  const alarmTime = new Date(dueTime);

  // Basic validation check
  if (!dueTime || isNaN(alarmTime) || alarmTime <= now) {
    return;
  }
  
  const timeToAlarm = alarmTime.getTime() - now.getTime();

  // Schedule the alarm action
  setTimeout(() => {
    try {
      // 1. Play Ringtone
      const audio = new Audio(RINGTONE_PATH);
      audio.loop = true; 
      audio.volume = 0.5; 
      audio.play();

      // 2. Show the non-blocking modal, passing the audio object to stop it later
      setAlarmModal({ show: true, taskText: taskText, audio: audio });

    } catch (e) {
      console.error("Audio playback failed. User may need to interact with the page first.", e);
      // Show modal without sound if playback fails
      setAlarmModal({ show: true, taskText: taskText, audio: null });
    }
  }, timeToAlarm);
};

function App() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState('low');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  
  // State for managing the custom alarm modal
  const [alarmModal, setAlarmModal] = useState({ show: false, taskText: '', audio: null });

  const handleAddTodo = () => {
    if (inputValue.trim() !== '') {
      // Combine date and time into a single string for Date object parsing
      const fullDueDate = `${dueDate}T${dueTime}`;
      
      const newTodo = {
        id: Date.now(),
        text: inputValue,
        priority: priority,
        dueDate: dueDate,
        dueTime: dueTime,
        fullDueDate: fullDueDate,
        completed: false,
      };
      setTodos([...todos, newTodo]);
      
      // Set the alarm for the new task
      if (dueDate && dueTime) {
        setTaskAlarm(newTodo.text, newTodo.fullDueDate, setAlarmModal);
      }

      setInputValue('');
      setPriority('low');
      setDueDate('');
      setDueTime('');
    }
  };

  const handleDeleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const handleToggleComplete = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const handleDismissAlarm = () => {
    if (alarmModal.audio) {
      alarmModal.audio.pause();
      alarmModal.audio.currentTime = 0;
    }
    setAlarmModal({ show: false, taskText: '', audio: null });
  };


  const renderTodoList = () => (
    <ul className="todo-list">
      {todos.map(todo => (
        <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''} ${todo.priority}-priority`}>
          <div className="todo-content">
            <span className="todo-text">{todo.text}</span>
            <span className="todo-details">
              Due: {todo.dueDate || 'No Date'} {todo.dueTime && `at ${todo.dueTime}`} | Priority: {todo.priority.toUpperCase()}
            </span>
          </div>
          <div className="todo-actions">
            {/* The updated button structure */}
            <button 
              onClick={() => handleToggleComplete(todo.id)} 
              className="complete-btn" 
              title={todo.completed ? 'Undo' : 'Complete'}
            />
            <button 
              onClick={() => handleDeleteTodo(todo.id)} 
              className="delete-btn" 
              title="Delete Task"
            />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="todo-container">
      <h1>Niyojan</h1>
      <div className="input-section">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new task..."
          className="task-input"
        />
        <div className="options-group">
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="priority-select">
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="due-date-input"
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            className="due-date-input"
          />
        </div>
        <button onClick={handleAddTodo} className="add-btn">Add Task</button>
      </div>
      
      {renderTodoList()}

      {/* Alarm Modal UI */}
      {alarmModal.show && (
          <div className="alarm-modal-overlay">
              <div className="alarm-modal">
                  <h2>🚨 Task Alarm!</h2>
                  <p className="alarm-task-text">{alarmModal.taskText}</p>
                  <button onClick={handleDismissAlarm}>
                      Dismiss
                  </button>
              </div>
          </div>
      )}
    </div>
  );
}

export default App;