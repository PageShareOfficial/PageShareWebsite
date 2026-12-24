'use client';

import RightRail from './RightRail';
import {
  DESKTOP_RIGHT_RAIL_VIEWPORT_INSET_CLASS,
  DESKTOP_RIGHT_RAIL_WIDTH_CLASS,
} from '@/constants/appShellLayout';

/** Desktop right rail: fixed width, nudged left from the viewport edge at `lg+`. */
export default function RightSidebar() {
  return (
    <div
      className={[
        'hidden lg:fixed lg:inset-y-0 lg:z-40 lg:block lg:pl-4',
        DESKTOP_RIGHT_RAIL_WIDTH_CLASS,
        DESKTOP_RIGHT_RAIL_VIEWPORT_INSET_CLASS,
      ].join(' ')}
    >
      <RightRail />
    </div>
  );
}
