import React, { useCallback, useState } from 'react'

export default function TaskForm({ onAdd }) {
  const [text, setText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = useCallback(async (e) => {
    e.preventDefault()
    const value = text.trim()
    
    if (!value) {
      // Focus input if empty
      e.target.querySelector('input').focus()
      return
    }

    if (value.length > 200) {
      alert('La tarea no puede tener más de 200 caracteres')
      return
    }

    try {
      setIsSubmitting(true)
      await onAdd(value)
      setText('')
    } catch (error) {
      console.error('Error al agregar tarea:', error)
      alert('Error al agregar la tarea. Por favor, intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }, [text, onAdd])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      setText('')
      e.target.blur()
    }
  }, [])

  const handleChange = useCallback((e) => {
    setText(e.target.value)
  }, [])

  const remainingChars = 200 - text.length
  const isOverLimit = remainingChars < 0

  return (
    <form className="form" onSubmit={submit}>
      <div className="input-wrapper">
        <input
          className={`input ${isOverLimit ? 'input-error' : ''}`}
          type="text"
          value={text}
          placeholder="Ej. Estudiar hooks de React, preparar presentación..."
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Nueva tarea"
          aria-describedby="char-counter"
          maxLength={250}
          disabled={isSubmitting}
          autoComplete="off"
          autoFocus
        />
        {text.length > 150 && (
          <div 
            id="char-counter" 
            className={`char-counter ${isOverLimit ? 'error' : remainingChars < 20 ? 'warning' : ''}`}
          >
            {remainingChars} caracteres restantes
          </div>
        )}
      </div>
      
      <button 
        className="button" 
        type="submit"
        disabled={isSubmitting || !text.trim() || isOverLimit}
        aria-label={isSubmitting ? 'Agregando tarea...' : 'Agregar nueva tarea'}
      >
        {isSubmitting ? (
          <>
            <span className="spinner"></span>
            Agregando...
          </>
        ) : (
          <>
            <span className="plus-icon">+</span>
            Agregar
          </>
        )}
      </button>
    </form>
  )
}

// CSS adicional que necesitas agregar a styles.css:
/*
.input-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.input-error {
  border-color: var(--danger) !important;
  background: rgba(248, 113, 113, 0.1) !important;
}

.char-counter {
  font-size: 11px;
  color: var(--muted);
  text-align: right;
  margin-top: 2px;
}

.char-counter.warning {
  color: var(--warn);
}

.char-counter.error {
  color: var(--danger);
  font-weight: 600;
}

.spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 6px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.plus-icon {
  font-size: 16px;
  font-weight: bold;
  margin-right: 4px;
  line-height: 1;
}
*/