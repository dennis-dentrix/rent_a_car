import ConfirmMark from '@/components/ConfirmMark'

/** "Saved", said where it happened. */
export default function Confirmed({ children }) {
  return (
    <span role="status" className="flex animate-rise items-center gap-2 text-callout text-success">
      <ConfirmMark size={18} />
      {children}
    </span>
  )
}
