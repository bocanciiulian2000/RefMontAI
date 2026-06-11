'use client'

import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface NotificationItem {
  id: string
  title: string
  message: string
  read_at: string | null
  created_at: string
}

export function NotificationsMenu() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  const loadNotifications = () => {
    setIsLoading(true)
    fetch('/api/notifications', {
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) return

        const data = await response.json()
        setNotifications(Array.isArray(data.notifications) ? data.notifications : [])
        setUnreadCount(Number(data.unreadCount || 0))
      })
      .catch(() => undefined)
      .finally(() => setIsLoading(false))
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const markRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      credentials: 'include',
    }).catch(() => undefined)
    loadNotifications()
  }

  return (
    <DropdownMenu onOpenChange={(open) => {
      if (open) markRead()
    }}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative"
          aria-label="Notificări"
          title="Notificări"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notificări</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isLoading ? (
          <DropdownMenuItem disabled>Se încarcă...</DropdownMenuItem>
        ) : notifications.length > 0 ? (
          notifications.map((notification) => (
            <DropdownMenuItem key={notification.id} className="block cursor-default whitespace-normal py-3">
              <span className="block text-sm font-semibold text-foreground">{notification.title}</span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{notification.message}</span>
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuItem disabled>Nu ai notificări încă.</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
