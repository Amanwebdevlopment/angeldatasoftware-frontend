import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Briefcase,
  Calculator,
  CalendarRange,
  ChartColumn,
  FileText,
  Home,
  KeyRound,
  Layers3,
  LayoutDashboard,
  ListOrdered,
  Mail,
  Percent,
  Scale,
  Settings2,
  Shield,
  SlidersHorizontal,
  Users,
  Wallet,
} from 'lucide-react';

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

export type NavGroup = {
  label: string;
  icon: LucideIcon;
  children: NavItem[];
};

export type NavEntry = NavItem | NavGroup;

export function isNavGroup(entry: NavEntry): entry is NavGroup {
  return 'children' in entry;
}

export const mainNav: NavEntry[] = [
  { label: 'Home', path: '/dashboard', icon: Home },
  { label: 'Trade Book', path: '/trade-book', icon: BookOpen },
  { label: 'Position Report', path: '/positions', icon: ChartColumn },
  {
    label: 'Master',
    icon: Layers3,
    children: [
      { label: 'Brokerage', path: '/master/brokerage', icon: Percent },
      { label: 'Valan', path: '/master/valan', icon: CalendarRange },
    ],
  },
  {
    label: 'Finance',
    icon: Wallet,
    children: [
      { label: 'Carry Forward / Interest', path: '/finance/interest', icon: Calculator },
    ],
  },
  {
    label: 'Reports',
    icon: FileText,
    children: [
      { label: 'Trade Report', path: '/reports/trade', icon: FileText },
      { label: 'Ledger Report', path: '/reports/ledger', icon: BookOpen },
      { label: 'Trial Balance', path: '/reports/trial-balance', icon: Scale },
      { label: 'Opening Balance Sheet', path: '/reports/opening-balance', icon: Briefcase },
      { label: 'Order/Trade Log', path: '/reports/log', icon: ListOrdered },
      { label: 'Email Log', path: '/reports/email-log', icon: Mail },
    ],
  },
  {
    label: 'Settings',
    icon: Settings2,
    children: [
      { label: 'System User', path: '/user/system-users', icon: Users },
      { label: 'User Rights', path: '/user/rights', icon: Shield },
      { label: 'Cpanel', path: '/settings/cpanel', icon: SlidersHorizontal },
    ],
  },
];

export const userNav: NavItem[] = [
  { label: 'Change Password', path: '/user/change-password', icon: KeyRound },
  { label: 'System User', path: '/user/system-users', icon: Users },
  { label: 'User Rights', path: '/user/rights', icon: Shield },
  { label: 'Setting', path: '/user/setting', icon: Settings2 },
];

export const brandIcon = LayoutDashboard;
