export type InboxNotificationIcon = 'heart' | 'star' | 'coffee' | 'sparkles'

export type InboxNotificationAction = 'modal' | 'expand'

export interface InboxNotification {
  id: string
  title: string
  message: string
  timeLabel: string
  isRead: boolean
  icon: InboxNotificationIcon
  actionType: InboxNotificationAction
  expandedMessage?: string
  actionLabel?: string
}
