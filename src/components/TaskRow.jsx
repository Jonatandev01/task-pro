import React, { useCallback, useState } from 'react'

export default function TaskRow({ task, onToggle, onRemove }) {
  const [isRemoving, setIsRemoving] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  const handleToggle = useCallback(async () => {
    try {
      await onToggle()
    } catch (error) {
      console.error('Error al actualizar tarea:', error)
      alert('Error al actualizar la tarea. Por favor, intenta de nuevo.')
    }
  }, [onToggle])

  const handleRemove = useCallback(async () => {
    if (!showConfirmDelete) {
      setShowConfirmDelete(true)
      setTimeout(() => setShowConfirmDelete(false), 3000) // Auto-hide after 3s
      return
    }

    try {
      setIsRemoving(true)
      await onRemove()
    } catch (error) {
      console.error('Error al eliminar tarea:', error)
      alert('Error al eliminar la tarea. Por favor, intenta de nuevo.')
      setIsRemoving(false)
    }
  }, [onRemove, showConfirmDelete])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleToggle()
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      handleRemove()
    }
  }, [handleToggle, handleRemove])

  const formatDate = (timestamp) => {
    if (!timestamp) return '—'
    
    const date = new Date(timestamp.seconds * 1000)
    const now = new Date()
    const diff = now - date
    
    // Si es menos de 1 minuto
    if (diff < 60000) return 'Ahora'
    
    // Si es menos de 1 hora
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000)
      return `Hace ${minutes} min`
    }
    
    // Si es menos de 24 horas
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000)
      return `Hace ${hours}h`
    }
    
    // Si es menos de 7 días
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000)
      return `Hace ${days}d`
    }
    
    // Formato normal
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const taskTextStyle = {
    textDecoration: task.completed ? 'line-through' : 'none',
    opacity: task.completed ? 0.7 : 1,
    transition: 'all 0.2s ease'
  }

  return (
    <div 
      className={`item ${task.completed ? 'completed' : ''} ${isRemoving ? 'removing' : ''}`} 
      role="listitem"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`Tarea: ${task.title}. ${task.completed ? 'Completada' : 'Pendiente'}`}
    >
      <input
        className="checkbox"
        type="checkbox"
        checked={!!task.completed}
        onChange={handleToggle}
        aria-label={`${task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}: ${task.title}`}
        disabled={isRemoving}
      />
      
      <div className="task-content">
        <p className="item-title" style={taskTextStyle}>
          {task.title}
        </p>
        <div className="item-meta">
          <span className="date">{formatDate(task.createdAt)}</span>
          {task.completed && (
            <>
              <span className="separator"> • </span>
              <span className="status completed-status">Completada</span>
            </>
          )}
        </div>
      </div>
      
      <div className="task-actions">
        <button 
          className={`icon-btn delete-btn ${showConfirmDelete ? 'confirm' : ''}`}
          onClick={handleRemove} 
          disabled={isRemoving}
          aria-label={showConfirmDelete ? 'Confirmar eliminación' : 'Eliminar tarea'}
          title={showConfirmDelete ? 'Haz clic de nuevo para confirmar' : 'Eliminar tarea'}
        >
          {isRemoving ? (
            <span className="spinner-small"></span>
          ) : showConfirmDelete ? (
            '✓'
          ) : (
            '🗑️'
          )}
        </button>
      </div>
    </div>
  )
}

// CSS adicional que necesitas agregar a styles.css:
/*
.item.completed {
  background: rgba(52, 211, 153, 0.05);
  border-color: rgba(52, 211, 153, 0.2);
}

.item.removing {
  opacity: 0.5;
  transform: translateX(-10px);
  pointer-events: none;
}

.task-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.task-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.delete-btn.confirm {
  background: rgba(52, 211, 153, 0.2);
  color: var(--ok);
  border-color: var(--ok);
  animation: pulse 0.5s ease-in-out;
}

.separator {
  color: var(--muted);
  opacity: 0.5;
}

.completed-status {
  color: var(--ok);
  font-weight: 500;
  font-size: 11px;
}

.spinner-small {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.item:focus {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
*/