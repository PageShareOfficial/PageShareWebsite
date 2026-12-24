import type { IconType } from 'react-icons';
import type { LucideIcon } from 'lucide-react';
import {
  Bookmark,
  FlaskConical,
  GrSchedule,
  List,
  LuChartCandlestick,
  MdOutlineWorkspacePremium,
  MessageCircle,
  Search,
  Settings,
  ShieldCheck,
  User,
} from '@/constants/icons';
import { ROUTES } from '@/constants/routes';

export type AppNavIcon = LucideIcon | IconType;

export type MobileBottomTabItem = {
  name: string;
  href: string;
  icon: AppNavIcon;
  prefetch?: boolean;
  isProfile?: boolean;
  guestAuthOnTap?: boolean;
};

export type MobileMenuLinkItem = {
  name: string;
  href: string;
  icon: AppNavIcon;
  prefetch?: boolean;
  requiresAuth?: boolean;
};

export const MOBILE_BOTTOM_TABS: MobileBottomTabItem[] = [
  { name: 'Predictions', icon: LuChartCandlestick, href: ROUTES.predictions },
  { name: 'Discussions', icon: MessageCircle, href: ROUTES.discussions },
  { name: 'Discover', icon: Search, href: ROUTES.discover },
  {
    name: 'Profile',
    icon: User,
    href: '#',
    prefetch: false,
    isProfile: true,
    guestAuthOnTap: true,
  },
];

export const MOBILE_MENU_LINKS: MobileMenuLinkItem[] = [
  { name: 'Watchlist', icon: List, href: ROUTES.watchlist, requiresAuth: true },
  { name: 'Labs', icon: FlaskConical, href: ROUTES.labs },
  { name: 'Bookmarks', icon: Bookmark, href: ROUTES.bookmarks, requiresAuth: true },
  { name: 'Events', icon: GrSchedule, href: ROUTES.events },
  { name: 'Settings', icon: Settings, href: ROUTES.settings, requiresAuth: true },
];

export const MOBILE_MENU_ADMIN_LINK: MobileMenuLinkItem = {
  name: 'Admin',
  icon: ShieldCheck,
  href: ROUTES.admin,
  prefetch: false,
};

export const MOBILE_MENU_PREMIUM = {
  name: 'Premium',
  icon: MdOutlineWorkspacePremium,
} as const;
