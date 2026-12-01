/** A titled short list: what to bring, what to tell us, the rules. `titleAs` is h2 directly under a page's heading. */
export default function Checklist({ title, items, note, titleAs: Title = 'h3' }) {
  return (
    <div className="border-t border-separator pt-4">
      <Title className="text-headline md:text-title-2">{title}</Title>
      <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-reading marker:text-label-3">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {note && <p className="mt-3 text-footnote text-label-2">{note}</p>}
    </div>
  )
}
