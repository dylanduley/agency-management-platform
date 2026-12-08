import { Button, Card, PageHeader } from '../components/ui';
import { cn } from '../lib/cn';
import { timeAgo } from '../lib/format';
import { markAllNotificationsRead, useNotifications } from '../lib/notifications';

export default function Notifications() {
  const { items, unread } = useNotifications();

  return (
    <>
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread` : 'You’re all caught up'}
        actions={
          <Button variant="secondary" disabled={!unread} onClick={markAllNotificationsRead}>
            Mark all as read
          </Button>
        }
      />
      <Card>
        <ul className="divide-y divide-slate-100">
          {items.map((n) => (
            <li key={n.id} className={cn('flex gap-4 px-5 py-4', !n.read && 'bg-brand-50/50')}>
              <span className={cn('mt-2 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-600')} />
              <div className="min-w-0 flex-1">
                <p className={cn('text-sm text-ink', !n.read && 'font-semibold')}>{n.title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{n.body}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-500">{timeAgo(n.time)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
