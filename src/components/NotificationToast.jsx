import React, { useEffect, useState, useCallback } from 'react'

const NotificationToast = ({ notification, onClose }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    if (notification) {
      setIsVisible(true)
      
      const timer = setTimeout(() => {
        handleClose()
      }, notification.duration || 4000)

      return () => clearTimeout(timer)
    }
  }, [notification])

  const handleClose = useCallback(() => {
    setIsExiting(true)
    setTimeout(() => {
      setIsVisible(false)
      setIsExiting(false)
      onClose()
    }, 300) // Tiempo para la animación de salida
  }, [onClose])

  if (!notification || !isVisible) return null

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return '✅'
      case 'error': return '❌'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return '📝'
    }
  }

  const getColorClass = () => {
    switch (notification.type) {
      case 'success': return 'toast-success'
      case 'error': return 'toast-error'
      case 'warning': return 'toast-warning'
      case 'info': return 'toast-info'
      default: return 'toast-default'
    }
  }

  return (
    <div 
      className={`notification-toast ${getColorClass()} ${isExiting ? 'toast-exit' : 'toast-enter'}`}
      role="alert"
      aria-live={notification.type === 'error' ? 'assertive' : 'polite'}
    >
      <div className="toast-content">
        <span className="toast-icon" aria-hidden="true">{getIcon()}</span>
        <div className="toast-message">
          <p className="toast-title">{notification.title}</p>
          {notification.message && (
            <p className="toast-description">{notification.message}</p>
          )}
        </div>
      </div>
      
      <button 
        className="toast-close-btn"
        onClick={handleClose}
        aria-label="Cerrar notificación"
        type="button"
      >
        ×
      </button>
      
      <div className="toast-progress">
        <div 
          className="toast-progress-bar"
          style={{
            animationDuration: `${notification.duration || 4000}ms`
          }}
        />
      </div>
    </div>
  )
}

// Hook para manejar notificaciones
export const useNotifications = () => {
  const [notification, setNotification] = useState(null)

  const showNotification = useCallback((type, title, message, duration = 4000) => {
    setNotification({
      type,
      title,
      message,
      duration,
      id: Date.now()
    })
  }, [])

  const showSuccess = useCallback((title, message) => {
    showNotification('success', title, message)
  }, [showNotification])

  const showError = useCallback((title, message) => {
    showNotification('error', title, message, 6000) // Errores duran más
  }, [showNotification])

  const showWarning = useCallback((title, message) => {
    showNotification('warning', title, message)
  }, [showNotification])

  const showInfo = useCallback((title, message) => {
    showNotification('info', title, message)
  }, [showNotification])

  const clearNotification = useCallback(() => {
    setNotification(null)
  }, [])

  return {
    notification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    clearNotification,
    NotificationComponent: () => (
      <NotificationToast 
        notification={notification} 
        onClose={clearNotification} 
      />
    )
  }
}

export default NotificationToast

// CSS adicional que necesitas agregar a styles.css:
/*
.notification-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 320px;
  max-width: 480px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.4);
  backdrop-filter: blur(10px);
  z-index: 1000;
  overflow: hidden;
  position: relative;
}

.toast-enter {
  animation: slideInRight 0.3s ease-out;
}

.toast-exit {
  animation: slideOutRight 0.3s ease-in;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

.toast-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 40px 16px 16px;
}

.toast-icon {
  font-size: 20px;
  margin-top: 2px;
}

.toast-message {
  flex: 1;
  min-width: 0;
}

.toast-title {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.3;
}

.toast-description {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.4;
}

.toast-close-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.toast-close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text);
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.1);
}

.toast-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  width: 100%;
  transform-origin: left;
  animation: progressShrink linear;
}

@keyframes progressShrink {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}

.toast-success {
  border-left: 4px solid var(--ok);
}

.toast-error {
  border-left: 4px solid var(--danger);
}

.toast-warning {
  border-left: 4px solid var(--warn);
}

.toast-info {
  border-left: 4px solid var(--accent);
}

.toast-default {
  border-left: 4px solid var(--muted);
}

@media (max-width: 480px) {
  .notification-toast {
    top: 10px;
    right: 10px;
    left: 10px;
    min-width: auto;
  }
}
*/