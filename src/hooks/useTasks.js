import { useCallback, useEffect, useRef, useState } from 'react'
import { 
  streamTasks, 
  addTask as addTaskApi, 
  toggleTask as toggleTaskApi, 
  removeTask as removeTaskApi,
  testFirestoreConnection
} from '../services/tasks.js'

export function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const unsubscribeRef = useRef(null)

  // Verificar estado de conexión
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Stream de tareas con manejo de errores mejorado
  useEffect(() => {
    let isMounted = true
    
    const initializeStream = async () => {
      try {
        setError(null)
        
        // Verificar conexión antes de inicializar
        if (isOnline) {
          const connectionOk = await testFirestoreConnection()
          if (!connectionOk && isMounted) {
            setError('No se puede conectar a Firebase. Verifica tu conexión.')
            setLoading(false)
            return
          }
        }

        // Inicializar stream
        const unsubscribe = streamTasks(
          (taskList) => {
            if (isMounted) {
              setTasks(taskList)
              setLoading(false)
              setError(null)
            }
          },
          (error) => {
            if (isMounted) {
              console.error('Error en stream de tareas:', error)
              setError(`Error al cargar tareas: ${error.message}`)
              setLoading(false)
            }
          }
        )
        
        unsubscribeRef.current = unsubscribe
      } catch (error) {
        if (isMounted) {
          console.error('Error inicializando stream:', error)
          setError(`Error de inicialización: ${error.message}`)
          setLoading(false)
        }
      }
    }

    initializeStream()

    return () => {
      isMounted = false
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
        unsubscribeRef.current = null
      }
    }
  }, [isOnline])

  // Agregar tarea con optimistic update
  const addTask = useCallback(async (title) => {
    if (!title || title.trim().length === 0) {
      throw new Error('El título no puede estar vacío')
    }

    const tempId = `temp-${Date.now()}`
    const optimisticTask = {
      id: tempId,
      title: title.trim(),
      completed: false,
      createdAt: { seconds: Date.now() / 1000 },
      isOptimistic: true
    }

    // Optimistic update - agregar inmediatamente a la UI
    setTasks(prevTasks => [optimisticTask, ...prevTasks])

    try {
      const newTaskId = await addTaskApi({ title })
      
      // Actualizar con el ID real cuando Firebase responda
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === tempId 
            ? { ...task, id: newTaskId, isOptimistic: false }
            : task
        )
      )
    } catch (error) {
      // Revertir optimistic update en caso de error
      setTasks(prevTasks => prevTasks.filter(task => task.id !== tempId))
      throw error
    }
  }, [])

  // Toggle tarea con optimistic update
  const toggleTask = useCallback(async (task) => {
    if (!task || !task.id) {
      throw new Error('Tarea inválida')
    }

    const originalCompleted = task.completed
    
    // Optimistic update
    setTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === task.id 
          ? { ...t, completed: !t.completed, isOptimistic: true }
          : t
      )
    )

    try {
      await toggleTaskApi(task)
      
      // Marcar como no optimistic cuando Firebase confirme
      setTasks(prevTasks =>
        prevTasks.map(t =>
          t.id === task.id 
            ? { ...t, isOptimistic: false }
            : t
        )
      )
    } catch (error) {
      // Revertir optimistic update
      setTasks(prevTasks =>
        prevTasks.map(t =>
          t.id === task.id 
            ? { ...t, completed: originalCompleted, isOptimistic: false }
            : t
        )
      )
      throw error
    }
  }, [])

  // Eliminar tarea con optimistic update
  const removeTask = useCallback(async (task) => {
    if (!task || !task.id) {
      throw new Error('Tarea inválida')
    }

    const taskToRemove = { ...task }
    
    // Optimistic update - remover inmediatamente de la UI
    setTasks(prevTasks => prevTasks.filter(t => t.id !== task.id))

    try {
      await removeTaskApi(task)
      console.log(`Tarea ${task.id} eliminada exitosamente`)
    } catch (error) {
      // Revertir optimistic update - restaurar la tarea
      setTasks(prevTasks => {
        const restored = [...prevTasks]
        // Insertar en la posición original (al principio para tareas recientes)
        restored.unshift(taskToRemove)
        return restored
      })
      
      console.error('Error al eliminar tarea:', error)
      throw error
    }
  }, [])

  // Función para limpiar tareas completadas
  const clearCompleted = useCallback(async () => {
    const completedTasks = tasks.filter(task => task.completed)
    
    if (completedTasks.length === 0) {
      return
    }

    // Optimistic update
    setTasks(prevTasks => prevTasks.filter(task => !task.completed))

    try {
      // Eliminar una por una (puedes usar batch si implementas removeMultipleTasks)
      await Promise.all(
        completedTasks.map(task => removeTaskApi(task))
      )
    } catch (error) {
      // Revertir optimistic update
      setTasks(prevTasks => [...completedTasks, ...prevTasks])
      throw error
    }
  }, [tasks])

  // Función para reintento en caso de error
  const retry = useCallback(() => {
    setError(null)
    setLoading(true)
    
    // Reinicializar el stream
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
    }
    
    // Triggear re-efecto
    setIsOnline(prev => !prev && true)
  }, [])

  return { 
    tasks, 
    loading, 
    error,
    isOnline,
    addTask, 
    toggleTask, 
    removeTask,
    clearCompleted,
    retry
  }
}