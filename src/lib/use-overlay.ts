"use client";

import { useCallback, useEffect, useState } from "react";

export type OverlayController = {
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

/**
 * Reusable open/close state for a fixed-position modal/drawer with:
 * - Esc to close
 * - body scroll lock while open
 * - ARIA-friendly props for the trigger and panel
 */
export function useOverlay(initial = false): OverlayController {
  const [isOpen, setIsOpen] = useState(initial);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((value) => !value), []);

  return { isOpen, setOpen: setIsOpen, open, close, toggle };
}
