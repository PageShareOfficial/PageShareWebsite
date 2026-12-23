'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LuChartCandlestick,
  MdOutlineWorkspacePremium,
  MessageCircle,
  Search,
  User,
} from '@/constants/icons';
import { ROUTES } from '@/constants/routes';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';

const NAV_ITEMS = [
  { name: 'Predictions', icon: LuChartCandlestick, href: ROUTES.predictions },
  { name: 'Discussions', icon: MessageCircle, href: ROUTES.discussions },
  { name: 'Discover', icon: Search, href: ROUTES.discover },
  { name: 'Premium', icon: MdOutlineWorkspacePremium, href: ROUTES.plans },
] as const;

function isActive(pathname: string, href: string): boolean {
  return pathname === href;
}

export default function UnauthMobileBottomBar() {
  const pathname = usePathname();
  const { openAuth } = useAuthOverlay();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="App navigation"
    >
      <div className="flex h-16 max-w-full items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              prefetch
              className={`flex min-w-0 flex-1 flex-col items-center justify-center transition-colors ${
                active ? 'text-white' : 'text-gray-400'
              }`}
            >
              <Icon className="mb-1 h-5 w-5 shrink-0" aria-hidden />
              <span className="truncate px-1 text-[10px] font-medium">{item.name}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => openAuth({ view: 'signin' })}
          className="flex min-w-0 flex-1 flex-col items-center justify-center text-gray-400 transition-colors hover:text-white"
        >
          <User className="mb-1 h-5 w-5 shrink-0" aria-hidden />
          <span className="truncate px-1 text-[10px] font-medium">Sign in</span>
        </button>
      </div>
    </nav>
  );
}
