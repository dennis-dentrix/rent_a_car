/** Two icons in one place: `isOn` shows `on`, otherwise `off`, and the change crosses over through a blur. */
export default function IconSwap({ isOn, on, off }) {
  return (
    <span className="swap" aria-hidden="true">
      <span data-hidden={!isOn}>{on}</span>
      <span data-hidden={isOn}>{off}</span>
    </span>
  )
}
