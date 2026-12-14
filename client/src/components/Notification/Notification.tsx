import { useEffect } from 'react'
import type { AppNotification } from '../../types/notification'
import { NOTIFICATION_DURATION_MS } from '../../utils/constants'
import closeIcon from '../../images/icons/close.svg'
import '../../styles/notification.css'

interface NotificationProps {
  notification: AppNotification | null
  onClose: () => void
}

function Notification({ notification, onClose }: NotificationProps) {
  useEffect(() => {
    if (!notification) return

    const timer = setTimeout(onClose, NOTIFICATION_DURATION_MS)
    return () => clearTimeout(timer)
  }, [notification, onClose])

  return (
    <div className="notification-region" aria-live="polite">
      {notification && (
        <div
          key={notification.id}
          className={`notification notification_type_${notification.type}`}
          role={notification.type === 'error' ? 'alert' : 'status'}
        >
          <p className="notification__text">{notification.text}</p>
          <button
            className="notification__close"
            type="button"
            aria-label="Cerrar aviso"
            onClick={onClose}
          >
            <img src={closeIcon} alt="" width="18" height="18" />
          </button>
        </div>
      )}
    </div>
  )
}

export default Notification
