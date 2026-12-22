import { Briefcase, CarFront, Cog, Fuel, Gauge, Palette, Route, Users } from '@/components/icons'

/** The picture shown beside each detail of a car (the keys of `carFactList`). */
export const CAR_ICONS = {
  type: CarFront,
  seats: Users,
  luggage_capacity: Briefcase,
  transmission: Cog,
  fuel_type: Fuel,
  drive_type: Route,
  engine_cc: Gauge,
  colour: Palette,
}
