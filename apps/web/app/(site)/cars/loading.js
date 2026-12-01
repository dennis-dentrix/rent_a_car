import ResultsGrid from '@/components/ResultsGrid'
import Skeleton from '@/components/Skeleton'

// Same shape as the results, so the page does not jump when they arrive.
export default function Loading() {
  return (
    <>
      {/* Shapes only: a heading here would be a second one in the page that is sent. */}
      <div className="mb-5 flex flex-col gap-2" aria-hidden="true">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <div className="lg:pl-[19.5rem]" aria-hidden="true">
        <ResultsGrid>
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <Skeleton className="aspect-[3/4] w-full" />
            </li>
          ))}
        </ResultsGrid>
      </div>
    </>
  )
}
