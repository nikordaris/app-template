import * as React from 'react';
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  House,
  Info,
  LockKeyhole,
  LogOut,
  MapPin,
  Minus,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react-native/icons';
import { useAppColors } from '../tokens/colors';

type LucideIconComponent = typeof Calendar;

/**
 * Semantic icon names. Screens ask for a meaning (`back`, `settings`), not a glyph, so swapping
 * the icon set touches only this registry. Add names here as the app needs them.
 */
export type IconName =
  | 'home'
  | 'calendar'
  | 'profile'
  | 'group'
  | 'settings'
  | 'notifications'
  | 'back'
  | 'chevronDown'
  | 'chevronRight'
  | 'check'
  | 'close'
  | 'minus'
  | 'plus'
  | 'search'
  | 'sparkles'
  | 'alert'
  | 'info'
  | 'success'
  | 'lock'
  | 'time'
  | 'location'
  | 'signOut';

const iconRegistry: Record<IconName, LucideIconComponent> = {
  home: House,
  calendar: Calendar,
  profile: UserRound,
  group: UsersRound,
  settings: Settings,
  notifications: Bell,
  back: ChevronLeft,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  check: Check,
  close: X,
  minus: Minus,
  plus: Plus,
  search: Search,
  sparkles: Sparkles,
  alert: CircleAlert,
  info: Info,
  success: CircleCheck,
  lock: LockKeyhole,
  time: Clock,
  location: MapPin,
  signOut: LogOut,
};

export type IconTone =
  'default' | 'muted' | 'primary' | 'inverse' | 'danger' | 'success' | 'warning' | 'info';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AppIconProps {
  name: IconName;
  size?: IconSize | number;
  tone?: IconTone;
  color?: string;
  strokeWidth?: number;
  testID?: string;
}

const sizeMap: Record<IconSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 'md',
  tone = 'default',
  color,
  strokeWidth = 2,
  testID,
}) => {
  const colors = useAppColors();
  const Icon = iconRegistry[name];
  const resolvedSize = typeof size === 'number' ? size : sizeMap[size];
  const resolvedColor =
    color ??
    {
      default: colors.foreground,
      muted: colors.mutedForeground,
      primary: colors.primary,
      inverse: colors.primaryForeground,
      danger: colors.destructive,
      success: colors.statusSuccess,
      warning: colors.statusWarning,
      info: colors.statusInfo,
    }[tone];

  return (
    <Icon
      color={resolvedColor}
      size={resolvedSize}
      strokeWidth={strokeWidth}
      testID={testID ?? `app-icon-${name}`}
    />
  );
};
