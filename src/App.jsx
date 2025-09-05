import React, { useMemo, useState, useCallback } from 'react'
import TaskForm from './components/TaskForm.jsx'
import TaskList from './components/TaskList.jsx'
import { useTasks } from './hooks/useTasks.js'
import { useNotifications } from './components/NotificationToast.jsx'

export default function App() {
  const { 
    tasks, 
    loading, 
    error, 
    isOnline, 
    addTask, 
    toggleTask, 
    removeTask, 
    clearCompleted, 
    retry 
  } = useTasks()
  
  const { 
    showSuccess, 
    showError, 
    showWarning, 
    NotificationComponent 
  } = useNotifications()
  
  const [filter, setFilter] = useState('all')

  // Filtrado de tareas mejorado
  const filtered = useMemo(() => {
    if (filter === 'completed') return tasks.filter(t => t.completed)
    if (filter === 'active') return tasks.filter(t => !t.completed)
    return tasks
  }, [tasks, filter])

  // Estadísticas de tareas
  const taskStats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.completed).length
    const pending = total - completed
    const optimistic = tasks.filter(t => t.isOptimistic).length
    return { total, completed, pending, optimistic }
  }, [tasks])

  // Handlers con notificaciones
  const handleAddTask = useCallback(async (title) => {
    try {
      await addTask(title)
      showSuccess('¡Tarea agregada!', `"${title}" se añadió a tu lista`)
    } catch (error) {
      showError('Error al agregar tarea', error.message)
      throw error // Re-throw para que el componente maneje el estado
    }
  }, [addTask, showSuccess, showError])

  const handleToggleTask = useCallback(async (task) => {
    try {
      await toggleTask(task)
      const action = task.completed ? 'reactivada' : 'completada'
      showSuccess(
        `¡Tarea ${action}!`, 
        `"${task.title}" se marcó como ${action}`
      )
    } catch (error) {
      showError('Error al actualizar tarea', error.message)
      throw error
    }
  }, [toggleTask, showSuccess, showError])

  const handleRemoveTask = useCallback(async (task) => {
    try {
      await removeTask(task)
      showSuccess('Tarea eliminada', `"${task.title}" se eliminó correctamente`)
    } catch (error) {
      showError('Error al eliminar tarea', error.message)
      throw error
    }
  }, [removeTask, showSuccess, showError])

  const handleClearCompleted = useCallback(async () => {
    const completedCount = taskStats.completed
    if (completedCount === 0) {
      showWarning('No hay tareas completadas', 'Todas tus tareas están pendientes')
      return
    }

    try {
      await clearCompleted()
      showSuccess(
        'Tareas limpiadas', 
        `Se eliminaron ${completedCount} tarea${completedCount > 1 ? 's' : ''} completada${completedCount > 1 ? 's' : ''}`
      )
    } catch (error) {
      showError('Error al limpiar tareas', error.message)
    }
  }, [clearCompleted, taskStats.completed, showSuccess, showError, showWarning])

  // Mostrar estado offline
  if (!isOnline) {
    return (
      <div className="container">
        <div className="offline-state card">
          <div className="offline-icon">🔌</div>
          <h2>Sin conexión</h2>
          <p>No tienes conexión a internet. Las tareas se sincronizarán cuando vuelvas a conectarte.</p>
          <button className="button" onClick={() => window.location.reload()}>
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  // Mostrar error con opción de reintentar
  if (error && !loading) {
    return (
      <div className="container">
        <div className="error-state card">
          <div className="error-icon">⚠️</div>
          <h2>Error de conexión</h2>
          <p>{error}</p>
          <div className="error-actions">
            <button className="button" onClick={retry}>
              Reintentar
            </button>
            <button className="button-secondary" onClick={() => window.location.reload()}>
              Recargar página
            </button>
          </div>
        </div>
        <NotificationComponent />
      </div>
    )
  }

  return (
    <div className="container">
      {/* Header con información de estado */}
      <header className="header">
        <div className="brand">
          <span className="badge">
            Firebase + React
            {taskStats.optimistic > 0 && (
              <span className="sync-indicator" title="Sincronizando cambios...">
                ⏳
              </span>
            )}
          </span>
          <h1 className="title">TaskFlow Pro — Gestión Inteligente</h1>
        </div>
        
        <div className="filters card">
          <button 
            className={`tab ${filter === 'all' ? 'active' : ''}`} 
            onClick={() => setFilter('all')}
            aria-label="Mostrar todas las tareas"
          >
            Todas ({taskStats.total})
          </button>
          <button 
            className={`tab ${filter === 'active' ? 'active' : ''}`} 
            onClick={() => setFilter('active')}
            aria-label="Mostrar tareas activas"
          >
            Activas ({taskStats.pending})
          </button>
          <button 
            className={`tab ${filter === 'completed' ? 'active' : ''}`} 
            onClick={() => setFilter('completed')}
            aria-label="Mostrar tareas completadas"
          >
            Completadas ({taskStats.completed})
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="card" aria-busy={loading}>
        <TaskForm onAdd={handleAddTask} />
        <TaskList
          tasks={filtered}
          loading={loading}
          onToggle={handleToggleTask}
          onRemove={handleRemoveTask}
        />
      </main>

      {/* Acciones rápidas */}
      {taskStats.completed > 0 && (
        <div className="quick-actions card">
          <p>
            Tienes {taskStats.completed} tarea{taskStats.completed > 1 ? 's' : ''} completada{taskStats.completed > 1 ? 's' : ''}
          </p>
          <button 
            className="button-secondary"
            onClick={handleClearCompleted}
            aria-label={`Limpiar ${taskStats.completed} tareas completadas`}
          >
            🧹 Limpiar completadas
          </button>
        </div>
      )}

      {/* Footer mejorado */}
      <footer className="footer">
        <div className="stats">
          <p>
            <strong>{taskStats.total}</strong> tareas totales • 
            <span className="completed-count"> {taskStats.completed} completadas</span> • 
            <span className="pending-count"> {taskStats.pending} pendientes</span>
            {taskStats.optimistic > 0 && (
              <span className="sync-status"> • ⏳ {taskStats.optimistic} sincronizando</span>
            )}
          </p>
        </div>
        
        <div className="shortcuts">
          <p>
            Atajos: <span className="kbd">Enter</span> para agregar • 
            <span className="kbd">Click</span> para completar • 
            <span className="kbd">🗑️</span> para eliminar • 
            <span className="kbd">Esc</span> para limpiar
          </p>
        </div>
        
        <div className="connection-status">
          <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
            <span className="status-dot"></span>
            {isOnline ? 'Conectado a Firebase' : 'Sin conexión'}
          </div>
        </div>
        
        <div className="credits">
          <p>
            Desarrollado con ❤️ usando React & Firebase • 
            <strong>Versión Pro con sincronización optimista</strong>
          </p>
        </div>
      </footer>

      {/* Sistema de notificaciones */}
      <NotificationComponent />
    </div>
  )
}