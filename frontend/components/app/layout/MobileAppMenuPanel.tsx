'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  LogOut,
  Trash,
  X,
} from '@/constants/icons';
import {
  MOBILE_MENU_ADMIN_LINK,
  MOBILE_MENU_LINKS,
  MOBILE_MENU_PREMIUM,
  type MobileMenuLinkItem,
} from '@/constants/mobileAppNav';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { useMobileAppMenu } from '@/contexts/MobileAppMenuContext';
import { usePremiumOverlay } from '@/contexts/PremiumOverlayContext';
import { useAuthGatedNavigation } from '@/hooks/auth/useAuthGatedNavigation';
import { useAppNavState } from '@/hooks/layout/useAppNavState';
import { useCurrentUser } from '@/hooks/user/useCurrentUser';
import AvatarWithFallback from '@/components/app/common/AvatarWithFallback';
import AuthorBadges from '@/components/app/common/AuthorBadges';
import { settingsDeleteAccountPath } from '@/constants/routes';

function MenuLinkRow({
  item,
  isActive,
  onNavigate,
  onClick,
}: {
  item: MobileMenuLinkItem;
  isActive: boolean;
  onNavigate: () => void;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      prefetch={item.prefetch !== false}
      onClick={(event) => {
        onClick?.(event);
        onNavigate();
      }}
      className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/5 ${
        isActive ? 'bg-white/10 text-white' : 'text-white'
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      <span className="text-sm font-medium">{item.name}</span>
    </Link>
  );
}

export default function MobileAppMenuPanel() {
  const pathname = usePathname();
  const { session, signOut } = useAuth();
  const isGuest = !session;
  const { currentUser } = useCurrentUser();
  const { isOpen, closeMenu } = useMobileAppMenu();
  const { openAuth } = useAuthOverlay();
  const { openPremium, isOpen: isPremiumOpen } = usePremiumOverlay();
  const { promptAuthForProtectedHref } = useAuthGatedNavigation();
  const { isNavActive } = useAppNavState();

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  if (!isOpen) {
    return null;
  }

  const handleProtectedClick = (
    href: string,
    event: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    promptAuthForProtectedHref(href, event);
  };

  return (
    <>
      <button
        type="button"
        className="md:hidden fixed inset-0 z-[60] bg-black/60"
        aria-label="Close menu"
        onClick={closeMenu}
      />
      <aside
        className="md:hidden fixed inset-y-0 left-0 z-[70] flex w-[min(100%,18rem)] flex-col border-r border-white/10 bg-black shadow-xl"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
        aria-label="App menu"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <span className="text-sm font-semibold text-white">Menu</span>
          <button
            type="button"
            onClick={closeMenu}
            className="rounded-full p-2 text-gray-300 hover:bg-white/10 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scrollbar">
          {!isGuest ? (
            <div className="border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-3">
                <AvatarWithFallback
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  size={40}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="truncate text-sm font-semibold text-white">
                      {currentUser.displayName}
                    </span>
                    <AuthorBadges
                      subscriptionPlanId={currentUser.subscriptionPlanId}
                      isAdmin={currentUser.isAdmin}
                    />
                  </div>
                  <p className="truncate text-xs text-gray-400">@{currentUser.handle}</p>
                </div>
              </div>
            </div>
          ) : null}

          {MOBILE_MENU_LINKS.map((item) => (
            <MenuLinkRow
              key={item.name}
              item={item}
              isActive={isNavActive(item.href, item.name)}
              onNavigate={closeMenu}
              onClick={
                item.requiresAuth
                  ? (event) => handleProtectedClick(item.href, event)
                  : undefined
              }
            />
          ))}

          {!isGuest && currentUser.isAdmin ? (
            <MenuLinkRow
              item={MOBILE_MENU_ADMIN_LINK}
              isActive={isNavActive(MOBILE_MENU_ADMIN_LINK.href, MOBILE_MENU_ADMIN_LINK.name)}
              onNavigate={closeMenu}
            />
          ) : null}

          <button
            type="button"
            onClick={() => {
              openPremium();
              closeMenu();
            }}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5 ${
              isPremiumOpen ? 'bg-white/10 text-white' : 'text-white'
            }`}
          >
            <MOBILE_MENU_PREMIUM.icon className="h-5 w-5 shrink-0" />
            <span className="text-sm font-medium">{MOBILE_MENU_PREMIUM.name}</span>
          </button>

          <div className="mt-2 border-t border-white/10 pt-2">
            {isGuest ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    openAuth({ view: 'signin' });
                    closeMenu();
                  }}
                  className="flex w-full items-center px-4 py-3 text-sm font-medium text-white hover:bg-white/5"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openAuth({ view: 'signup' });
                    closeMenu();
                  }}
                  className="flex w-full items-center px-4 py-3 text-sm font-medium text-cyan-400 hover:bg-white/5"
                >
                  Create account
                </button>
              </>
            ) : (
              <>
                <Link
                  href={settingsDeleteAccountPath()}
                  onClick={closeMenu}
                  className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-white/5 hover:text-red-300"
                >
                  <Trash className="h-4 w-4" />
                  <span className="text-sm">Delete account</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    void signOut();
                    closeMenu();
                  }}
                  className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-3 text-left hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4 text-gray-300" />
                  <span className="text-sm text-white">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
