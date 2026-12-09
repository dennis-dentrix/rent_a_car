/** The numbered clauses of the rental agreement, as the renter and the rental company read them. */
export default function Clauses({ clauses }) {
  return (
    <ol className="flex flex-col gap-4">
      {clauses.map((clause) => (
        <li key={clause.number}>
          <h2 className="text-headline">
            {clause.number}. {clause.title}
          </h2>
          <p className="mt-1 text-reading text-label-2">{clause.text}</p>
        </li>
      ))}
    </ol>
  )
}
