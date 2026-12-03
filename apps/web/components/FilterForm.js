'use client'

import { useId } from 'react'
import { ChevronDown } from '@/components/icons'
import { FUEL_TYPES, TRANSMISSIONS, formatMoney } from '@carvo/shared'
import Button from '@/components/Button'
import HiddenFields from '@/components/HiddenFields'
import Options from '@/components/Options'
import { copy } from '@/copy/en'
import { priceCaps } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { usePush } from '@/lib/use-push'

const text = copy.liveCars.filters
const ANY = { value: '', label: text.any }
const DRIVERS = [
  ANY,
  { value: 'self_drive', label: text.selfDrive },
  { value: 'chauffeur_driven', label: text.chauffeur },
]
const GEARBOXES = [
  ANY,
  ...TRANSMISSIONS.map((value) => ({ value, label: copy.carFacts.transmission[value] })),
]
const FUELS = [
  ANY,
  ...FUEL_TYPES.map((value) => ({ value, label: copy.carFacts.fuel_type[value] })),
]

const BOX =
  'min-h-control w-full rounded-control border border-transparent bg-fill px-3 text-input md:text-callout'
const LABEL = 'text-caption font-bold uppercase text-label-2'

function Labelled({ label, children }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children(id)}
    </div>
  )
}

function Choice({ label, name, value, options }) {
  return (
    <Labelled label={label}>
      {(id) => (
        <span className="relative block">
          <select
            id={id}
            name={name}
            defaultValue={value ?? ''}
            className={`${BOX} appearance-none pr-7`}
          >
            <Options options={options} />
          </select>
          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-label-2"
            aria-hidden="true"
          />
        </span>
      )}
    </Labelled>
  )
}

// Several types ticked in the home page's search stay one choice here, until another is picked.
function typeOptions(facets, chosen) {
  const options = facets.map(({ class: { slug, name } }) => ({ value: slug, label: name }))
  const several = chosen?.includes(',') ? chosen.split(',').length : 0
  const kept = several ? [{ value: chosen, label: text.typeCount(several) }] : []
  return [ANY, ...kept, ...options]
}

function priceOptions(facets) {
  const lowest = Math.min(...facets.map((facet) => facet.lowest_kes))
  const highest = Math.max(...facets.map((facet) => facet.highest_kes))
  const caps = priceCaps(lowest, highest)
  return [ANY, ...caps.map((value) => ({ value: String(value), label: formatMoney(value) }))]
}

function Fields({ facets, params }) {
  return (
    <>
      <Labelled label={text.search}>
        {(id) => (
          <input
            id={id}
            type="search"
            name="q"
            defaultValue={params.q}
            maxLength={80}
            className={BOX}
          />
        )}
      </Labelled>
      <Choice label={text.driver} name="service" value={params.service} options={DRIVERS} />
      <Choice
        label={text.type}
        name="types"
        value={params.types ?? params.type}
        options={typeOptions(facets, params.types)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Choice label={text.gearbox} name="gear" value={params.gear} options={GEARBOXES} />
        <Choice label={text.fuel} name="fuel" value={params.fuel} options={FUELS} />
      </div>
      <Choice label={text.price} name="max" value={params.max} options={priceOptions(facets)} />
    </>
  )
}

/**
 * The filters, applied together. A plain GET form, so it works before scripts load; with them, the page changes
 * in place and the button says it is busy. The choices it does not show, such as dates, are carried along.
 */
export default function FilterForm({ facets, params }) {
  const [isApplying, push] = usePush()
  const { q, service, types, type, gear, fuel, max, ...rest } = params
  const carried = Object.fromEntries(Object.entries(rest).filter(([, value]) => value))
  const apply = (event) => {
    event.preventDefault()
    const chosen = Object.fromEntries(new FormData(event.currentTarget))
    push(withParams('/cars', chosen), { scroll: false })
  }
  return (
    <form action="/cars" role="search" onSubmit={apply} className="flex flex-col gap-4 p-4">
      <HiddenFields values={carried} />
      <Fields facets={facets} params={params} />
      <Button type="submit" isFullWidth isLoading={isApplying}>
        {text.apply}
      </Button>
    </form>
  )
}
