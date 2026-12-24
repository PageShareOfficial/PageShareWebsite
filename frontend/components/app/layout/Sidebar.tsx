'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageCircle,
  Search,
  FlaskConical,
  User,
  Ellipsis,
  LogOut,
  Pencil,
  List,
  Bookmark,
  Settings,
  Trash,
  MdOutlineWorkspacePremium,
  LuChartCandlestick,
  GrSchedule,
  ShieldCheck,
} from '@/constants/icons';
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthGatedNavigation } from '@/hooks/auth/useAuthGatedNavigation';
import { useCurrentUser } from '@/hooks/user/useCurrentUser';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { usePremiumOverlay } from '@/contexts/PremiumOverlayContext';
import { useClickOutside } from '@/hooks/common/useClickOutside';
import AvatarWithFallback from '@/components/app/common/AvatarWithFallback';
import AuthorBadges from '@/components/app/common/AuthorBadges';
import Skeleton from '@/components/app/common/Skeleton';
import {
  ROUTES,
  profilePath,
  settingsDeleteAccountPath,
  signedInLandingPath,
} from '@/constants/routes';

const PostComposer = dynamic(() => import('../composer/PostComposer'), { ssr: false });

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser } = useCurrentUser();
  const { session, signOut, loading: authLoading } = useAuth();
  const isGuest = !session;
  const { openAuth } = useAuthOverlay();
  const { promptAuthForProtectedHref } = useAuthGatedNavigation();
  const { isOpen: isPremiumOpen, openPremium } = usePremiumOverlay();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isComposerModalOpen, setIsComposerModalOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  // Close menus when clicking outside
  useClickOutside({
    ref: desktopMenuRef,
    handler: () => setIsProfileMenuOpen(false),
    enabled: isProfileMenuOpen,
  });

  // Handle scroll for watchlist button fade
  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      setIsScrolling(true);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  const handleLogout = () => {
    signOut();
  };

  const handlePostSubmit = (text: string, media?: File[], gifUrl?: string, poll?: { options: string[]; duration: number }) => {
    // TODO: Submit post
    setIsComposerModalOpen(false);
  };

  // All nav items including watchlist for mobile and tablet
  // Profile uses prefetch={false} to avoid compiling /[username] before login (prevents 401s)
  const hasProfile = Boolean(currentUser?.handle);
  const profileHref = hasProfile ? profilePath(currentUser.handle) : '#';
  const allNavItems = [
    { name: 'Predictions', icon: LuChartCandlestick, href: ROUTES.predictions, prefetch: true },
    { name: 'Discussions', icon: MessageCircle, href: ROUTES.discussions, prefetch: true },
    { name: 'Discover', icon: Search, href: ROUTES.discover, prefetch: true },
    { name: 'Labs', icon: FlaskConical, href: ROUTES.labs, prefetch: true },
    { name: 'Watchlist', icon: List, href: ROUTES.watchlist, prefetch: true },
    { name: 'Bookmarks', icon: Bookmark, href: ROUTES.bookmarks, prefetch: true },
    { name: 'Settings', icon: Settings, href: ROUTES.settings, prefetch: true },
    { name: 'Profile', icon: User, href: profileHref, prefetch: false },
    { name: 'Premium', icon: MdOutlineWorkspacePremium, href: ROUTES.plans, prefetch: true },
    { name: 'Events', icon: GrSchedule, href: ROUTES.events, prefetch: true },
    ...(currentUser.isAdmin
      ? [{ name: 'Admin', icon: ShieldCheck, href: ROUTES.admin, prefetch: false }]
      : []),
  ];

  // Desktop nav items (without watchlist since it's in right rail, but with Premium and Settings)
  const desktopNavItems = allNavItems.filter(item => item.name !== 'Watchlist');
  
  // Tablet nav items (without watchlist since it's a floating button, but with Premium and Settings)
  const tabletNavItems = allNavItems.filter(item => item.name !== 'Watchlist');

  const isProfileRouteActive = (handle: string) => {
    const base = profilePath(handle);
    return pathname === base || pathname.startsWith(`${base}/`);
  };

  const getActiveNav = (href: string, navName?: string) => {
    if (href === '#') return false;
    if (navName === 'Profile') {
      return hasProfile && isProfileRouteActive(currentUser.handle);
    }
    if (href === ROUTES.settings) {
      return pathname === ROUTES.settings || pathname.startsWith(`${ROUTES.settings}/`);
    }
    return pathname === href;
  };

  const renderNavItem = (item: (typeof allNavItems)[0]) => {
    const Icon = item.icon;
    const isPremium = item.name === 'Premium';
    const isProfile = item.name === 'Profile';
    const isActive = isPremium ? isPremiumOpen : getActiveNav(item.href, item.name);
    const itemClassName = `flex items-center justify-center lg:justify-start lg:space-x-3 px-2 lg:px-4 py-3 rounded-xl transition-colors group ${
      isActive ? 'bg-white/10 text-white font-medium' : 'text-gray-300 hover:bg-white/5'
    }`;

    if (isPremium) {
      return (
        <button
          key={item.name}
          type="button"
          onClick={openPremium}
          className={`w-full ${itemClassName}`}
          aria-expanded={isPremiumOpen}
          title={item.name}
        >
          <Icon className="w-5 h-5 shrink-0" />
          <span className="hidden lg:inline">{item.name}</span>
        </button>
      );
    }

    return (
      <Link
        key={item.name}
        href={item.href}
        prefetch={item.prefetch !== false}
        onMouseEnter={isProfile && hasProfile ? () => router.prefetch(profileHref) : undefined}
        onFocus={isProfile && hasProfile ? () => router.prefetch(profileHref) : undefined}
        onClick={(event) => {
          if (promptAuthForProtectedHref(item.href, event)) {
            return;
          }
          if (isProfile && isGuest) {
            event.preventDefault();
            openAuth({ view: 'signin' });
            return;
          }
          if (isProfile && !hasProfile) event.preventDefault();
        }}
        className={itemClassName}
        aria-current={isActive ? 'page' : undefined}
        title={item.name}
        aria-disabled={isProfile && !hasProfile ? true : undefined}
      >
        <Icon className="w-5 h-5 shrink-0" />
        <span className="hidden lg:inline">{item.name}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside className="hidden md:flex flex-col h-screen border-r border-white/10 bg-black transition-all duration-300 md:sticky md:top-0 md:w-20 md:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-[275px]">
        {/* Logo Header */}
        <div className="p-4 lg:pl-2 lg:pr-2 flex items-center justify-center lg:justify-start">
          <Link href={signedInLandingPath()} prefetch={true} className="flex items-center lg:px-6">
            <Image
              src="/pageshare_final.png"
              alt="PageShare Logo"
              width={48}
              height={48}
              className="w-12 h-12 rounded-sm"
            />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-1 lg:px-4 py-2 space-y-1" aria-label="Main navigation">
          {/* Tablet (md-lg): Show nav items without watchlist (watchlist is floating button) */}
          <div className="lg:hidden">
            {tabletNavItems.map((item) => renderNavItem(item))}
          </div>
          <div className="hidden lg:block">
            {desktopNavItems.map((item) => renderNavItem(item))}
          </div>
          
          {!isGuest ? (
            <button
              type="button"
              onClick={() => setIsComposerModalOpen(true)}
              className="mt-2 flex w-full items-center justify-center rounded-xl bg-white px-2 py-3 font-semibold text-black transition-colors hover:bg-gray-100 group lg:justify-start lg:space-x-3 lg:px-4"
              title="Post"
            >
              <Pencil className="h-5 w-5 shrink-0" />
              <span className="hidden lg:inline">Post</span>
            </button>
          ) : null}
        </nav>

        {/* User Profile Section */}
        {!isGuest ? (
        <div className="px-1 lg:px-4 py-4 border-t border-white/10 relative" ref={desktopMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="w-full flex items-center justify-center lg:justify-start lg:space-x-3 px-2 lg:px-4 py-3 rounded-xl hover:bg-white/5 transition-colors group"
          >
            {authLoading ? (
              <>
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 min-w-0 hidden lg:block space-y-2">
                  <Skeleton variant="text" width={120} height={14} className="rounded-sm" />
                  <Skeleton variant="text" width={80} height={12} className="rounded-sm" />
                </div>
              </>
            ) : (
              <>
                <AvatarWithFallback
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  size={40}
                  className="shrink-0"
                />
                <div className="flex-1 min-w-0 text-left hidden lg:block">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="font-semibold text-white text-sm truncate">
                      {currentUser.displayName}
                    </span>
                    <AuthorBadges
                    subscriptionPlanId={currentUser.subscriptionPlanId}
                    isAdmin={currentUser.isAdmin}
                  />
                  </div>
                  <div className="text-gray-400 text-xs truncate">
                    @{currentUser.handle}
                  </div>
                </div>
                <Ellipsis className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors shrink-0 hidden lg:block" />
              </>
            )}
          </button>

          {/* Dropdown Menu */}
          {isProfileMenuOpen && (
            <div className="absolute bottom-full left-0 lg:left-4 lg:right-4 right-0 mb-2 bg-black border border-white/10 rounded-xl shadow-lg overflow-hidden z-50 min-w-[200px] lg:min-w-0">
              <div className="px-4 py-3 border-b border-white/10 lg:hidden">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="font-semibold text-white text-sm truncate">
                    {currentUser.displayName}
                  </span>
                  <AuthorBadges
                    subscriptionPlanId={currentUser.subscriptionPlanId}
                    isAdmin={currentUser.isAdmin}
                  />
                </div>
                <div className="text-gray-400 text-xs truncate">
                  @{currentUser.handle}
                </div>
              </div>
              <Link
                href={settingsDeleteAccountPath()}
                onClick={() => setIsProfileMenuOpen(false)}
                className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors text-left text-red-400 hover:text-red-300"
              >
                <Trash className="w-4 h-4" />
                <span className="text-sm">Delete account</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors text-left border-t border-white/10"
              >
                <LogOut className="w-4 h-4 text-gray-300" />
                <span className="text-white text-sm">Logout</span>
              </button>
            </div>
          )}
        </div>
        ) : null}
      </aside>

      {/* Post composer modal - desktop & tablet */}
      {!isGuest && isComposerModalOpen && (
        <PostComposer
          currentUser={currentUser}
          onSubmit={handlePostSubmit}
          onClose={() => setIsComposerModalOpen(false)}
          isModal={true}
        />
      )}

      {/* Tablet Floating Watchlist Button - Opens Watchlist Page */}
      {!isGuest ? (
      <Link
        href={ROUTES.watchlist}
        prefetch={true}
        className={`hidden md:flex lg:hidden fixed bottom-6 right-6 z-40 items-center space-x-2 px-4 py-3 bg-white text-black rounded-lg shadow-lg hover:bg-gray-100 transition-all duration-300 ${
          isScrolling ? 'opacity-30' : 'opacity-100'
        }`}
        aria-label="Watchlist"
      >
        <List className="w-5 h-5 shrink-0" />
        <span className="text-sm font-medium whitespace-nowrap">
          Watchlist
        </span>
      </Link>
      ) : null}
    </>
  );
}
