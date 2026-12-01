import LinkPending from '@/components/LinkPending'
import Link from 'next/link'
import { Check, ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { FUEL_TYPES, TRANSMISSIONS } from '@carvo/shared'
import AskButton from '@/components/AskButton'
import HiddenFields from '@/components/HiddenFields'
import PriceSlider from '@/components/PriceSlider'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { toggledTypes } from '@/lib/live-cars'
import { withParams } from '@/lib/query'

const text = copy.liveCars.filters
const DRIVERS = [
  { value: '', label: text.either },
  { value: 'self_drive', label: text.selfDrive },
  { value: 'chauffeur_driven', label: text.chauffeur },
]
const GEARBOXES = [
  { value: '', label: text.either },
  ...TRANSMISSIONS.map((value) => ({ value, label: copy.carFacts.transmission[value] })),
]
const FUELS = [
  { value: '', label: text.either },
  ...FUEL_TYPES.map((value) => ({ value, label: copy.carFacts.fuel_type[value] })),
]

function Group({ title, children }) {
  return (
    <details open className="group/filter border-b border-separator pb-4 last:border-b-0">
      <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-2">
        <h3 className="text-caption uppercase text-label-2">{title}</h3>
        <ChevronDown
          size={16}
          className="text-primary transition-transform group-open/filter:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="flex flex-col gap-3 pt-2">{children}</div>
    </details>
  )
}

const SEGMENT =
  'justify-center whitespace-nowrap rounded-control border px-3 text-footnote font-semibold'

// How a choice looks: a pill in a row, or a line with a radio mark.
const LOOKS = {
  segments: {
    list: 'flex flex-wrap gap-2',
    link: (isOn) =>
      cx(
        SEGMENT,
        isOn
          ? 'border-primary bg-primary text-on-primary'
          : 'border-separator bg-surface text-label-2',
      ),
  },
  radios: {
    list: 'flex flex-col',
    link: (isOn) => cx('gap-3 text-body', isOn && 'font-semibold'),
    mark: (isOn) => (
      <span
        className={cx(
          'size-5 shrink-0 rounded-pill border',
          isOn ? 'border-[6px] border-primary' : 'border-label-3/40',
        )}
      />
    ),
  },
}

// Choices where exactly one is on.
function Choices({ name, params, options, look }) {
  const { list, link, mark } = LOOKS[look]
  return (
    <ul className={list}>
      {options.map((option) => {
        const isOn = (params[name] ?? '') === option.value
        return (
          <li key={option.value || 'any'}>
            <Link
              href={withParams('/cars', { ...params, [name]: option.value })}
              aria-current={isOn ? 'true' : undefined}
              className={cx('flex min-h-touch items-center', link(isOn))}
            >
              {mark?.(isOn)}
              {option.label}
              <LinkPending size={14} className="ml-1" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Tick({ isOn }) {
  return (
    <span
      className={cx(
        'flex size-5 shrink-0 items-center justify-center rounded-md border',
        isOn ? 'border-primary bg-primary text-on-primary' : 'border-separator',
      )}
    >
      {isOn && <Check size={14} aria-hidden="true" />}
    </span>
  )
}

// Each car type with how many cars it has; any number may be ticked.
function Types({ facets, params }) {
  const chosen = (params.types ?? '').split(',')
  return (
    <ul className="flex flex-col">
      {facets.map(({ class: { slug, name }, cars: count }) => {
        const isOn = chosen.includes(slug)
        const types = toggledTypes(params.types, slug)
        return (
          <li key={slug}>
            <Link
              href={withParams('/cars', { ...params, type: '', types })}
              aria-pressed={isOn}
              role="button"
              className="flex min-h-touch items-center gap-3 text-body"
            >
              <Tick isOn={isOn} />
              <span className="flex-1">{name}</span>
              <LinkPending size={14} />
              <span className="num rounded-pill bg-fill px-2 text-footnote text-label-2">
                {count}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// Searches by make, model, or type, keeping the other choices. A plain form, so it works before scripts load.
function WordSearch({ params: { q, ...kept } }) {
  const chosen = Object.fromEntries(Object.entries(kept).filter(([, value]) => value))
  return (
    <form action="/cars" role="search" className="relative">
      <HiddenFields values={chosen} />
      <Search
        size={18}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label-2"
        aria-hidden="true"
      />
      <input
        key={q ?? ''}
        type="search"
        name="q"
        defaultValue={q}
        maxLength={80}
        aria-label={text.search}
        placeholder={text.search}
        className="min-h-touch w-full rounded-control bg-fill pl-10 pr-3 text-input md:text-callout"
      />
    </form>
  )
}

function RailBody({ facets, params }) {
  const lowest = Math.min(...facets.map((facet) => facet.lowest_kes))
  const highest = Math.max(...facets.map((facet) => facet.highest_kes))
  return (
    <div className="flex flex-col gap-4 p-4">
      <WordSearch params={params} />
      <Group title={text.driver}>
        <Choices look="segments" name="service" params={params} options={DRIVERS} />
      </Group>
      {highest > lowest && (
        <Group title={text.price}>
          <PriceSlider key={params.max ?? ''} lowest={lowest} highest={highest} params={params} />
        </Group>
      )}
      <Group title={text.type}>
        <Types facets={facets} params={params} />
      </Group>
      <Group title={text.gearbox}>
        <Choices look="radios" name="gear" params={params} options={GEARBOXES} />
      </Group>
      <Group title={text.fuel}>
        <Choices look="radios" name="fuel" params={params} options={FUELS} />
      </Group>
    </div>
  )
}

// Reset keeps the search (place and dates) and clears the narrowing.
const cleared = ({ start, end, startTime, endTime, pickup }) =>
  withParams('/cars', { start, end, startTime, endTime, pickup })

/** The filter rail: beside the results on a wide screen, folded behind one button on a phone. */
export default function FilterRail({ facets, params: { cursor, ...params } }) {
  return (
    <aside aria-label={text.title} className="flex flex-col gap-4">
      <details className="group overflow-hidden rounded-panel border border-separator bg-surface shadow-1 lg:hidden">
        <summary className="flex min-h-touch cursor-pointer list-none items-center gap-2 px-5 text-headline">
          <SlidersHorizontal size={18} aria-hidden="true" />
          {text.title}
        </summary>
        <RailBody facets={facets} params={params} />
      </details>
      <div className="hidden overflow-hidden rounded-panel border border-separator bg-surface lg:block">
        <div className="flex items-center justify-between px-4 pt-4">
          <h2 className="flex items-center gap-2 text-headline">{text.by}</h2>
          <Link href={cleared(params)} className="text-footnote font-semibold text-primary">
            {text.reset}
          </Link>
        </div>
        <RailBody facets={facets} params={params} />
      </div>
      <div className="hidden rounded-panel bg-bg-grouped p-5 lg:block">
        <h2 className="text-headline">{text.helpTitle}</h2>
        <p className="mt-1 text-footnote text-label-2">{text.helpText}</p>
        <AskButton variant="tonal" className="mt-3">
          {text.helpAction}
        </AskButton>
      </div>
    </aside>
  )
}
