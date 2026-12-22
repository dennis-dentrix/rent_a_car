import AskButton from '@/components/AskButton'
import EmptyState from '@/components/EmptyState'

/**
 * Says a list is still filling, and takes what the visitor is looking for as a question. `text` has `title`,
 * `message`, `action`, and `question`; `children` is a second way on, if there is one.
 */
export default function ComingSoon({ text, icon, children }) {
  return (
    <div className="rounded-panel border border-dashed border-separator">
      <EmptyState
        icon={icon}
        title={text.title}
        message={text.message}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            {children}
            <AskButton variant="tonal" isFullWidth={false} defaultMessage={text.question}>
              {text.action}
            </AskButton>
          </div>
        }
      />
    </div>
  )
}
