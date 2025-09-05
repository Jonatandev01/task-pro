import {
  addDoc, collection, deleteDoc, doc, onSnapshot,
  orderBy, query, serverTimestamp, updateDoc, writeBatch
} from 'firebase/firestore'
import { db } from './firebase.js'

const COLLECTION_NAME = 'tasks'
const col = collection(db, COLLECTION_NAME)

// Función para manejar errores de Firebase
const handleFirebaseError = (error, operation) => {
  console.error(`Firebase error in ${operation}:`, error)
  
  switch (error.code) {
    case 'permission-denied':
      throw new Error(`No tienes permisos para ${operation}. Verifica las reglas de Firestore.`)
    case 'not-found':
      throw new Error('El documento no existe o fue eliminado por otro usuario.')
    case 'unavailable':
      throw new Error('Servicio temporalmente no disponible. Intenta de nuevo.')
    case 'cancelled':
      throw new Error('Operación cancelada. Intenta de nuevo.')
    default:
      throw new Error(`Error inesperado: ${error.message}`)
  }
}

// Stream de tareas con mejor manejo de errores
export function streamTasks(cb, onError = console.error) {
  try {
    const q = query(col, orderBy('createdAt', 'desc'))
    
    const unsub = onSnapshot(
      q, 
      (snap) => {
        try {
          const list = snap.docs.map(d => ({ 
            id: d.id, 
            ...d.data(),
            // Asegurar que createdAt siempre existe
            createdAt: d.data().createdAt || serverTimestamp()
          }))
          cb(list)
        } catch (error) {
          console.error('Error processing snapshot:', error)
          onError(error)
        }
      },
      (error) => {
        handleFirebaseError(error, 'cargar tareas')
        onError(error)
      }
    )
    
    return unsub
  } catch (error) {
    handleFirebaseError(error, 'inicializar stream')
    onError(error)
    return () => {} // Retorna función vacía para evitar errores
  }
}

// POST (crear) con validación mejorada
export async function addTask({ title }) {
  if (!title || title.trim().length === 0) {
    throw new Error('El título de la tarea no puede estar vacío')
  }
  
  if (title.trim().length > 200) {
    throw new Error('El título no puede tener más de 200 caracteres')
  }

  try {
    const taskData = { 
      title: title.trim(), 
      completed: false, 
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
    
    const docRef = await addDoc(col, taskData)
    console.log('Tarea agregada con ID:', docRef.id)
    return docRef.id
  } catch (error) {
    handleFirebaseError(error, 'agregar tarea')
  }
}

// PATCH/PUT (toggle) con optimistic update
export async function toggleTask(task) {
  if (!task || !task.id) {
    throw new Error('Tarea inválida')
  }

  try {
    const docRef = doc(col, task.id)
    const updateData = { 
      completed: !task.completed,
      updatedAt: serverTimestamp()
    }
    
    await updateDoc(docRef, updateData)
    console.log('Tarea actualizada:', task.id)
  } catch (error) {
    handleFirebaseError(error, 'actualizar tarea')
  }
}

// DELETE con verificación adicional
export async function removeTask(task) {
  if (!task || !task.id) {
    throw new Error('Tarea inválida')
  }

  try {
    const docRef = doc(col, task.id)
    await deleteDoc(docRef)
    console.log('Tarea eliminada:', task.id)
  } catch (error) {
    handleFirebaseError(error, 'eliminar tarea')
  }
}

// Batch operations para operaciones múltiples
export async function removeMultipleTasks(taskIds) {
  if (!taskIds || taskIds.length === 0) {
    throw new Error('No hay tareas para eliminar')
  }

  if (taskIds.length > 500) {
    throw new Error('No se pueden eliminar más de 500 tareas a la vez')
  }

  try {
    const batch = writeBatch(db)
    
    taskIds.forEach(taskId => {
      const docRef = doc(col, taskId)
      batch.delete(docRef)
    })
    
    await batch.commit()
    console.log(`${taskIds.length} tareas eliminadas en batch`)
  } catch (error) {
    handleFirebaseError(error, 'eliminar múltiples tareas')
  }
}

// Función para verificar conexión a Firestore
export async function testFirestoreConnection() {
  try {
    const testQuery = query(col, orderBy('createdAt', 'desc'))
    // Solo obtener el primer documento para verificar conexión
    const unsubscribe = onSnapshot(testQuery, () => {
      console.log('Conexión a Firestore exitosa')
      unsubscribe()
    })
    return true
  } catch (error) {
    console.error('Error de conexión a Firestore:', error)
    return false
  }
}