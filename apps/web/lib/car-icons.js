import { Briefcase, Car, Cog, Fuel, Gauge, Palette, Route, Users } from 'lucide-react'

/** The picture shown beside each detail of a car (the keys of `carFactList`). */
export const CAR_ICONS = {
  type: Car,
  seats: Users,
  luggage_capacity: Briefcase,
  transmission: Cog,
  fuel_type: Fuel,
  drive_type: Route,
  engine_cc: Gauge,
  colour: Palette,
}
