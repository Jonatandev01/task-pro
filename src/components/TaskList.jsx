import React, { memo } from 'react'
import TaskRow from './TaskRow.jsx'

const TaskList = memo(function TaskList({ tasks, loading, onToggle, onRemove }) {
  if (loading) {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <div className="spinner-large"></div>
        <p className="loading-text">Cargando desde Firebase...</p>
      </div>
    )
  }

  if (!tasks.length) {
    return (
      <div className="empty-state" role="status">
        <div className="empty-icon">📝</div>
        <h3 className="empty-title">No hay tareas aún</h3>
        <p className="empty-description">
          ¡Agrega tu primera tarea arriba para comenzar a organizarte!
        </p>
        <div className="empty-tips">
          <p className="tip">💡 <strong>Consejo:</strong> Mantén las tareas específicas y alcanzables</p>
        </div>
      </div>
    )
  }

  return (
    <div className="list" role="list" aria-label={`Lista de ${tasks.length} tareas`}>
      {tasks.map(task => (
        <TaskRow 
          key={task.id} 
          task={task} 
          onToggle={() => onToggle(task)} 
          onRemove={() => onRemove(task)} 
        />
      ))}
    </div>
  )
})

export default TaskList

// CSS adicional que necesitas agregar a styles.css:
/*
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  gap: 16px;
}

.spinner-large {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-top: 3px solid var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  color: var(--muted);
  font-size: 14px;
  margin: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  gap: 16px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 8px;
  opacity: 0.7;
}

.empty-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
  margin: 0;
}

.empty-description {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
  max-width: 300px;
  line-height: 1.5;
}

.empty-tips {
  margin-top: 24px;
  padding: 16px;
  background: rgba(34, 211, 238, 0.05);
  border: 1px solid rgba(34, 211, 238, 0.2);
  border-radius: 12px;
  max-width: 350px;
}

.tip {
  font-size: 13px;
  color: var(--muted);
  margin: 0;
  line-height: 1.4;
}

.tip strong {
  color: var(--accent);
}
*/