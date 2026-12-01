import { describe, expect, it } from 'vitest'
import { calendarLink, countdown, splitBookings, tripTasks, isOver } from './trip.js'

const file = (type, status, at = '2027-01-01T00:00:00Z') => ({
  type,
  status,
  file_confirmed_at: at,
})
const states = (documents, agreement) =>
  tripTasks({ documents }, agreement).map((task) => task.state)

describe('what is left to do before pickup', () => {
  it('asks for both documents and the signature at the start', () => {
    expect(states([], { signature: null })).toEqual(['todo', 'todo', 'todo'])
  })

  it('counts only files that arrived and still stand', () => {
    const documents = [
      file('national_id', 'replaced'),
      file('national_id', 'uploaded'),
      file('driving_licence', 'uploaded', null),
    ]
    expect(states(documents, { signature: { signed_name: 'A' } })).toEqual([
      'checking',
      'todo',
      'done',
    ])
  })

  it('is done only when every file of a document is accepted', () => {
    const licence = (...all) => states(all.map((status) => file('driving_licence', status)))[1]
    expect(licence('verified', 'uploaded')).toBe('checking')
    expect(licence('verified', 'rejected')).toBe('rejected')
    expect(licence('verified', 'verified')).toBe('done')
  })
})

describe('booking the same car again', () => {
  it('is offered once a booking is over, not while it stands', () => {
    expect(['closed', 'cancelled', 'expired'].every(isOver)).toBe(true)
    expect(['requested', 'confirmed', 'active'].some(isOver)).toBe(false)
  })
})

const hire = (status) => ({
  status,
  reference: 'BK-1',
  start_at: '2027-03-04T06:00:00Z',
  end_at: '2027-03-07T06:00:00Z',
  pickup_place: 'JKIA, Nairobi',
})

describe('how soon the next step of a booking is', () => {
  const on = (day, status) => countdown(hire(status), new Date(`${day}T09:00:00Z`))

  it('counts to the pickup before the hire, and to the return during it', () => {
    expect(on('2027-03-01', 'confirmed')).toBe('Pickup in 3 days')
    expect(on('2027-03-03', 'ready')).toBe('Pickup tomorrow')
    expect(on('2027-03-07', 'active')).toBe('Return today')
  })

  it('says nothing once the day has gone or the booking is over', () => {
    expect(on('2027-03-05', 'confirmed')).toBeNull()
    expect(on('2027-03-01', 'cancelled')).toBeNull()
  })
})

describe('adding a booking to a calendar', () => {
  it('carries the times and the place, with commas escaped', () => {
    const file = decodeURIComponent(calendarLink(hire('confirmed'), 'Mazda Demio'))
    expect(file).toContain('DTSTART:20270304T060000Z')
    expect(file).toContain('DTEND:20270307T060000Z')
    expect(file).toContain('LOCATION:JKIA\\, Nairobi')
  })
})

describe('a renter’s bookings', () => {
  const at = (id, { status = 'confirmed', start, end }) => ({
    id,
    status,
    start_at: `${start}T09:00:00Z`,
    end_at: `${end}T09:00:00Z`,
  })

  it('puts the soonest one first, then those ahead, then those done or ended', () => {
    const bookings = [
      at('later', { status: 'confirmed', start: '2027-04-01', end: '2027-04-03' }),
      at('ended', { status: 'confirmed', start: '2027-02-01', end: '2027-02-03' }),
      at('soon', { status: 'requested', start: '2027-03-05', end: '2027-03-07' }),
      at('cancelled', { status: 'cancelled', start: '2027-05-01', end: '2027-05-03' }),
    ]
    const split = splitBookings(bookings, new Date('2027-03-01T00:00:00Z'))
    expect(split.next.id).toBe('soon')
    expect(split.upcoming.map((booking) => booking.id)).toEqual(['later'])
    expect(split.past.map((booking) => booking.id)).toEqual(['cancelled', 'ended'])
  })
})
