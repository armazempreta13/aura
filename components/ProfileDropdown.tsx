'use client';

import { useState, useRef, useEffect, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { ChevronRight, HelpCircle, LogOut, MessageSquareWarning, Moon, Settings } from 'lucide-react';
import { auth } from '@/firebase';
import { useAppStore } from '@/lib/store';

type IconType = ComponentType<{ className?: string }>;

export function ProfileDropdown() {
  const { profile } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);

    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!profile) return null;

  const menuItems = [
    {
      icon: Settings,
      label: 'Configurações e privacidade',
      href: '/settings/privacy',
      hasArrow: true,
    },
    {
      icon: HelpCircle,
      label: 'Ajuda e suporte',
      href: '/help',
      hasArrow: true,
    },
    {
      icon: Moon,
      label: 'Tela e acessibilidade',
      href: '/settings/accessibility',
      hasArrow: true,
    },
    {
      icon: MessageSquareWarning,
      label: 'Dar feedback',
      subLabel: 'Ajude-nos a melhorar',
      href: '/feedback',
    },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border border-border/50 hover:ring-2 hover:ring-primary/20 transition-all"
      >
        {profile.photoURL ? (
          <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
            {profile.displayName?.charAt(0).toUpperCase() || 'U'}
          </div>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[360px] bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border/50 overflow-hidden z-50 flex flex-col p-3">
          <div className="p-2 rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.05)] border border-border/30 mb-2">
            <Link
              href={`/profile/${profile.uid}`}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
                    {profile.displayName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-[15px] text-foreground leading-tight">{profile.displayName}</h3>
              </div>
            </Link>

            <div className="px-2 pb-2 pt-1">
              <Link
                href="/profiles"
                onClick={() => setIsOpen(false)}
                className="block w-full py-1.5 text-center text-[14px] font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
              >
                Ver todos os perfis
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {menuItems.map((item) => (
              <MenuLink
                key={item.label}
                icon={item.icon}
                label={item.label}
                subLabel={item.subLabel}
                hasArrow={item.hasArrow}
                href={item.href}
                onNavigate={() => setIsOpen(false)}
              />
            ))}

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-lg transition-colors w-full text-left"
            >
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5 text-foreground" />
              </div>
              <span className="font-semibold text-[15px] text-foreground flex-1">Sair</span>
            </button>
          </div>

          <div className="mt-3 px-2 text-[12px] text-muted-foreground leading-relaxed">
            Privacidade · Termos · Publicidade · Escolhas para anúncios · Cookies · Mais
          </div>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  icon: Icon,
  label,
  subLabel,
  hasArrow,
  href,
  onNavigate,
}: {
  icon: IconType;
  label: string;
  subLabel?: string;
  hasArrow?: boolean;
  href: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-lg transition-colors w-full text-left"
    >
      <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-foreground" />
      </div>
      <div className="flex-1 flex flex-col">
        <span className="font-semibold text-[15px] text-foreground">{label}</span>
        {subLabel && <span className="text-[12px] text-muted-foreground">{subLabel}</span>}
      </div>
      {hasArrow && <ChevronRight className="w-5 h-5 text-muted-foreground" />}
    </Link>
  );
}
