import { createElement } from 'react'
import { FILLED_PATHS } from './icon-paths-filled.js'
import { OUTLINE_PATHS } from './icon-paths.js'

// The one icon set: Material 3 symbols. Each is named for what it stands for. `isFilled` draws the solid form,
// which marks the current page and a thing that is on. An icon is hidden from screen readers unless labelled.
const icon = (name) =>
  function Icon({ size = 24, isFilled = false, ...rest }) {
    const isLabelled = Boolean(rest['aria-label'])
    const path = (isFilled && FILLED_PATHS[name]) || OUTLINE_PATHS[name]
    return createElement(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 -960 960 960',
        fill: 'currentColor',
        role: isLabelled ? 'img' : undefined,
        'aria-hidden': isLabelled ? undefined : true,
        ...rest,
      },
      createElement('path', { d: path }),
    )
  }

export const ArrowLeft = icon('ArrowLeft')
export const ArrowRight = icon('ArrowRight')
export const BadgeCheck = icon('BadgeCheck')
export const BadgePercent = icon('BadgePercent')
export const Ban = icon('Ban')
export const BellRing = icon('BellRing')
export const Briefcase = icon('Briefcase')
export const Building2 = icon('Building2')
export const CalendarArrowDown = icon('CalendarArrowDown')
export const CalendarArrowUp = icon('CalendarArrowUp')
export const CalendarCheck = icon('CalendarCheck')
export const CalendarDays = icon('CalendarDays')
export const CalendarPlus = icon('CalendarPlus')
export const CarFront = icon('CarFront')
export const Check = icon('Check')
export const ChevronDown = icon('ChevronDown')
export const ChevronLeft = icon('ChevronLeft')
export const ChevronRight = icon('ChevronRight')
export const ChevronUp = icon('ChevronUp')
export const CircleAlert = icon('CircleAlert')
export const CircleCheck = icon('CircleCheck')
export const CircleDollarSign = icon('CircleDollarSign')
export const CircleHelp = icon('CircleHelp')
export const CircleX = icon('CircleX')
export const ClipboardCheck = icon('ClipboardCheck')
export const ClipboardList = icon('ClipboardList')
export const Cog = icon('Cog')
export const Contact = icon('Contact')
export const Download = icon('Download')
export const ExternalLink = icon('ExternalLink')
export const Eye = icon('Eye')
export const EyeOff = icon('EyeOff')
export const FileCheck = icon('FileCheck')
export const FileText = icon('FileText')
export const Flag = icon('Flag')
export const Fuel = icon('Fuel')
export const Gauge = icon('Gauge')
export const Heart = icon('Heart')
export const Hourglass = icon('Hourglass')
export const House = icon('House')
export const ImagePlus = icon('ImagePlus')
export const Inbox = icon('Inbox')
export const Info = icon('Info')
export const KeyRound = icon('KeyRound')
export const LayoutDashboard = icon('LayoutDashboard')
export const LayoutGrid = icon('LayoutGrid')
export const Loader = icon('Loader')
export const LocateFixed = icon('LocateFixed')
export const LogIn = icon('LogIn')
export const LogOut = icon('LogOut')
export const MapPin = icon('MapPin')
export const MapPinned = icon('MapPinned')
export const Menu = icon('Menu')
export const MessageCircle = icon('MessageCircle')
export const MessageSquare = icon('MessageSquare')
export const Minus = icon('Minus')
export const Monitor = icon('Monitor')
export const Moon = icon('Moon')
export const Navigation = icon('Navigation')
export const Newspaper = icon('Newspaper')
export const PackageCheck = icon('PackageCheck')
export const PackagePlus = icon('PackagePlus')
export const Palette = icon('Palette')
export const PartyPopper = icon('PartyPopper')
export const Pencil = icon('Pencil')
export const Phone = icon('Phone')
export const Plane = icon('Plane')
export const Plus = icon('Plus')
export const Route = icon('Route')
export const ScrollText = icon('ScrollText')
export const Search = icon('Search')
export const SearchX = icon('SearchX')
export const SendHorizontal = icon('SendHorizontal')
export const Settings = icon('Settings')
export const Shapes = icon('Shapes')
export const ShieldCheck = icon('ShieldCheck')
export const SlidersHorizontal = icon('SlidersHorizontal')
export const Star = icon('Star')
export const Sun = icon('Sun')
export const Tag = icon('Tag')
export const Trash2 = icon('Trash2')
export const TriangleAlert = icon('TriangleAlert')
export const Truck = icon('Truck')
export const Undo2 = icon('Undo2')
export const Upload = icon('Upload')
export const User = icon('User')
export const UserCog = icon('UserCog')
export const Users = icon('Users')
export const Waypoints = icon('Waypoints')
export const WifiOff = icon('WifiOff')
export const X = icon('X')
