'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ProfileMenuProps {
  userName?: string;
  userEmail?: string;
  primaryLinkHref: string;
  primaryLinkLabel: string;
  onLogout: () => void;
}

export default function ProfileMenu({
  userName,
  userEmail,
  primaryLinkHref,
  primaryLinkLabel,
  onLogout,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, right: 16 });

  const initials = (userName || userEmail || 'U')
    .split(' ')
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    setPosition({
      top: rect.bottom + 8,
      right: Math.max(16, window.innerWidth - rect.right),
    });
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!buttonRef.current?.contains(target) && !dropdownRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    updatePosition();
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', updatePosition);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 flex items-center gap-2"
      >
        <span className="w-7 h-7 rounded-full bg-gradient-to-r from-yellow-400 to-purple-600 text-black text-xs font-bold flex items-center justify-center">
          {initials}
        </span>
        <span>Profile</span>
      </button>

      {mounted && open && createPortal(
        <div
          ref={dropdownRef}
          role="menu"
          className="fixed w-72 max-w-[calc(100vw-32px)] rounded-xl bg-slate-900 border border-white/30 shadow-2xl p-3 z-[99999]"
          style={{ top: position.top, right: position.right }}
        >
          <div className="p-2 border-b border-white/10">
            <p className="text-white font-semibold">{userName || 'User'}</p>
            <p className="text-white/70 text-sm break-all">{userEmail || 'No email'}</p>
          </div>

          <div className="pt-2 space-y-2">
            <Link
              href={primaryLinkHref}
              onClick={() => setOpen(false)}
              role="menuitem"
              className="block w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white"
            >
              {primaryLinkLabel}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full text-left px-3 py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-100"
            >
              Logout
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
