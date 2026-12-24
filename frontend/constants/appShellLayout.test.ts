import { describe, expect, it } from 'vitest';
import {
  buildAppShellCenterSlotClassName,
  buildAppShellMainClassName,
  buildAppShellRowClassName,
  DESKTOP_RIGHT_RAIL_OFFSET_CLASS,
} from '@/constants/appShellLayout';

describe('buildAppShellMainClassName', () => {
  it('reserves space for the mobile bottom tab bar', () => {
    expect(buildAppShellMainClassName()).toContain('pb-16');
  });
});

describe('buildAppShellRowClassName', () => {
  it('reserves left and right desktop rail space for auth and guest', () => {
    const rowClass = buildAppShellRowClassName();
    expect(rowClass).toContain(DESKTOP_RIGHT_RAIL_OFFSET_CLASS);
    expect(rowClass).toContain('lg:pl-[275px]');
    expect(rowClass).toContain('calc(350px+1rem)');
  });
});

describe('buildAppShellCenterSlotClassName', () => {
  it('fills the desktop gutter between fixed rails', () => {
    const centerSlotClass = buildAppShellCenterSlotClassName();
    expect(centerSlotClass).toContain('md:max-w-[600px]');
    expect(centerSlotClass).toContain('lg:max-w-none');
    expect(centerSlotClass).not.toContain('items-center');
  });
});

describe('buildAppShellMainClassName', () => {
  it('drops the width cap on desktop only', () => {
    expect(buildAppShellMainClassName()).toContain('max-w-[600px]');
    expect(buildAppShellMainClassName()).toContain('lg:max-w-none');
  });
});
