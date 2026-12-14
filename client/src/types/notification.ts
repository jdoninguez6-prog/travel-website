export type NotificationType = 'success' | 'error'

export interface AppNotification {
  id: number
  text: string
  type: NotificationType
}

export type NotifyFunction = (text: string, type?: NotificationType) => void
