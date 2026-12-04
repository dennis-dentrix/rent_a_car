import { cx } from '@/lib/cx'

// `page` sits on the page itself, `card` is a whole list with nothing in it, and `inline` is a part of a panel.
const LOOKS = {
  page: { box: 'py-10', badge: 'size-14', iconSize: 26, title: 'mt-2 text-headline' },
  card: {
    box: 'rounded-panel border border-separator bg-surface py-16 shadow-1',
    badge: 'size-14',
    iconSize: 26,
    title: 'mt-2 text-headline',
  },
  inline: { box: 'py-6', badge: 'size-10', iconSize: 20, title: 'text-cell text-label-2' },
}

/** One icon, one line, and at most one action. `titleAs` is h1 where this is the whole page. */
export default function EmptyState(props) {
  const { icon: Icon, title, message, action, variant = 'page' } = props
  const look = LOOKS[variant]
  const Title = props.titleAs ?? (variant === 'inline' ? 'p' : 'h2')
  return (
    <div className={cx('flex flex-col items-center gap-2 px-6 text-center', look.box)}>
      <span
        className={cx(
          'flex items-center justify-center rounded-pill bg-accent-subtle text-accent',
          look.badge,
        )}
      >
        <Icon size={look.iconSize} aria-hidden="true" />
      </span>
      <Title className={look.title}>{title}</Title>
      {message && <p className="max-w-xs text-callout text-label-2">{message}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
