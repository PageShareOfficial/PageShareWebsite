'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type MobileAppMenuContextValue = {
  isOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
};

const MobileAppMenuContext = createContext<MobileAppMenuContextValue | null>(null);

export function MobileAppMenuProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openMenu = useCallback(() => setIsOpen(true), []);
  const closeMenu = useCallback(() => setIsOpen(false), []);
  const toggleMenu = useCallback(() => setIsOpen((prev) => !prev), []);

  const value = useMemo(
    () => ({ isOpen, openMenu, closeMenu, toggleMenu }),
    [isOpen, openMenu, closeMenu, toggleMenu],
  );

  return (
    <MobileAppMenuContext.Provider value={value}>{children}</MobileAppMenuContext.Provider>
  );
}

export function useMobileAppMenu(): MobileAppMenuContextValue {
  const context = useContext(MobileAppMenuContext);
  if (!context) {
    throw new Error('useMobileAppMenu must be used within MobileAppMenuProvider');
  }
  return context;
}
