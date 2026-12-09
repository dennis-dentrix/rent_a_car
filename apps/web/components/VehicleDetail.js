import BackLink from '@/components/BackLink'
import { formatShortDate } from '@fika/shared'
import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import DeleteCar from '@/components/DeleteCar'
import EditRecord from '@/components/EditRecord'
import VehicleFacts from '@/components/VehicleFacts'
import InsetList from '@/components/InsetList'
import Mileage from '@/components/Mileage'
import ResourceForm from '@/components/ResourceForm'
import ResourceList from '@/components/ResourceList'
import VehiclePhotos from '@/components/VehiclePhotos'
import { copy } from '@/copy/en'
import { carName } from '@/lib/car-facts'
import { mediaUrl } from '@/lib/media'
import { registryFor } from '@/lib/resource-scopes'

const text = copy.adminFleet

// A photo whose address cannot be built (no media address set) is left out rather than shown broken.
const toPhotos = (paths = []) =>
  paths
    .map((path) => ({ path, url: mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL) }))
    .filter((photo) => photo.url)
const labels = (key) => text.resources[key].fields

const agreementItems = (agreements) =>
  agreements.map((agreement) => ({
    id: agreement.id,
    title: text.vehicle.agreementLine(
      agreement.commission_percent,
      formatShortDate(agreement.starts_on),
      agreement.ends_on ? formatShortDate(agreement.ends_on) : '…',
    ),
  }))

function NewAgreement({ vehicle, scope }) {
  const { fields } = registryFor(scope).agreements
  if (!vehicle.owner_id) return <p className="text-cell text-label-2">{text.vehicle.needOwner}</p>
  return (
    <details className="rounded-card border border-separator p-4">
      <summary className="min-h-touch cursor-pointer list-none text-section">
        {text.vehicle.addAgreement}
      </summary>
      <ResourceForm
        resource="agreements"
        scope={scope}
        fields={fields}
        labels={labels('agreements')}
        refs={{}}
        parent={vehicle.owner_id}
        fixed={{ vehicle_id: vehicle.id }}
      />
    </details>
  )
}

function Agreements({ vehicle, car }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-section">{text.vehicle.agreementsTitle}</h2>
      {vehicle.agreements.length ? (
        <InsetList items={agreementItems(vehicle.agreements)} />
      ) : (
        <p className="text-cell text-label-2">{text.vehicle.noAgreements}</p>
      )}
      {!car.isViewOnly && <NewAgreement vehicle={vehicle} scope={car.scope} />}
    </section>
  )
}

function Trackers({ vehicle, car }) {
  const { scope } = car
  const { fields, summarize } = registryFor(scope).trackers
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-section">{text.vehicle.trackersTitle}</h2>
      <ResourceList
        isReadOnly={car.isViewOnly}
        rows={vehicle.trackers}
        summarize={summarize}
        formProps={{
          resource: 'trackers',
          scope,
          fields,
          labels: labels('trackers'),
          refs: {},
          parent: vehicle.id,
        }}
      />
    </section>
  )
}

function EditCar({ vehicle, scope, refs }) {
  return (
    <EditRecord
      label={text.vehicle.edit}
      title={carName(vehicle, text.noMake)}
      row={vehicle}
      formProps={{
        resource: 'vehicles',
        scope,
        fields: registryFor(scope).vehicles.fields,
        labels: labels('vehicles'),
        refs,
        parent: vehicle.id,
      }}
    />
  )
}

/**
 * One car: everything about it with an edit drawer, its photos, trackers and owner agreements. `refs` are the choices
 * the edit form offers.
 */
export default function VehicleDetail({ vehicle, scope, backHref, refs, readings }) {
  const name = carName(vehicle, text.noMake)
  // The admin reads a rental company's car; only the company changes it.
  const isViewOnly = scope === 'admin' && Boolean(vehicle.company)
  const car = { scope, vehicleId: vehicle.id, isViewOnly }
  const edit = !isViewOnly && <EditCar vehicle={vehicle} scope={scope} refs={refs} />
  return (
    <AdminPage
      eyebrow={vehicle.registration}
      title={[name, vehicle.year].filter(Boolean).join(' ')}
      subtitle={text.statuses[vehicle.status]}
      actions={edit}
    >
      <BackLink href={backHref}>← {text.vehicle.back}</BackLink>
      {isViewOnly && <Alert title={text.runBy(vehicle.company)}>{text.viewOnly}</Alert>}
      <VehiclePhotos car={car} photos={toPhotos(vehicle.photo_paths)} />
      <VehicleFacts vehicle={vehicle} car={car} />
      <Mileage car={car} current={vehicle.mileage_km} readings={readings} />
      <Trackers vehicle={vehicle} car={car} />
      <Agreements vehicle={vehicle} car={car} />
      {scope === 'console' && <DeleteCar car={car} backHref={backHref} />}
      <p className="text-footnote text-label-3">{text.vehicle.sensitive}</p>
    </AdminPage>
  )
}
