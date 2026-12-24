/** Matches Sidebar `lg:w-[275px]` — keep in sync when rail width changes. */
export const DESKTOP_SIDEBAR_OFFSET_CLASS = 'lg:pl-[275px]';

export const DESKTOP_RIGHT_RAIL_WIDTH_CLASS = 'lg:w-[350px]';

/** Fixed rail sits inset from the viewport right; content width stays 350px. */
export const DESKTOP_RIGHT_RAIL_VIEWPORT_INSET_CLASS =
  'lg:right-4 xl:right-6 2xl:right-8';

/** Main column: rail width plus the same viewport inset (1rem / 1.5rem / 2rem). */
export const DESKTOP_RIGHT_RAIL_OFFSET_CLASS =
  'lg:pr-[calc(350px+1rem)] xl:pr-[calc(350px+1.5rem)] 2xl:pr-[calc(350px+2rem)]';

/** Max width of the feed / page content column (must be literal strings for Tailwind). */
export const APP_SHELL_MAIN_MAX_WIDTH_CLASS = 'max-w-[600px]';
export const APP_SHELL_TABLET_MAIN_MAX_WIDTH_CLASS = 'md:max-w-[600px]';

export function buildAppShellRowClassName(): string {
  return [
    'flex md:justify-center',
    DESKTOP_SIDEBAR_OFFSET_CLASS,
    DESKTOP_RIGHT_RAIL_OFFSET_CLASS,
  ].join(' ');
}

/** Fills space between rails; capped on tablet, full gutter width on desktop. */
export function buildAppShellCenterSlotClassName(): string {
  return [
    'flex min-w-0 flex-1 flex-col',
    APP_SHELL_TABLET_MAIN_MAX_WIDTH_CLASS,
    'lg:max-w-none',
  ].join(' ');
}

/** Reserves space for the shared mobile bottom tab bar. */
export function buildAppShellMainClassName(): string {
  return [
    'flex w-full min-w-0 flex-col',
    APP_SHELL_MAIN_MAX_WIDTH_CLASS,
    'lg:max-w-none',
    'pb-16 md:pb-0',
  ].join(' ');
}
