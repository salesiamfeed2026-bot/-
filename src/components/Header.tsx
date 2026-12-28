import {
  Briefcase,
  ClipboardCheck,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Screen } from '../data/recruitment';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  userEmail?: string | null;
  userDisplayName?: string | null;
  isHrStaff: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeScreen,
  onNavigate,
  userEmail,
  userDisplayName,
  isHrStaff,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const maxWidthClass =
    activeScreen === 'apply'
      ? 'max-w-3xl'
      : activeScreen === 'status'
        ? 'max-w-4xl'
        : activeScreen === 'hr'
          ? 'max-w-5xl'
          : 'max-w-6xl';

  const navItems: { id: Screen; label: string }[] = [
    { id: 'jobs', label: 'ตำแหน่งงาน' },
    { id: 'apply', label: 'สมัครงาน' },
    { id: 'status', label: 'ติดตามสถานะ' },
    ...(isHrStaff ? [{ id: 'hr' as Screen, label: 'ฝ่ายบุคคล (HR)' }] : []),
  ];

  const isSignedIn = Boolean(userEmail);
  const labelName = userDisplayName?.trim() || userEmail?.split('@')[0] || 'บัญชีผู้ใช้';
  const shortName = (() => {
    const parts = labelName.split(/\s+/);
    if (parts.length < 2) return labelName.slice(0, 14);
    return `${parts[0]} ${parts[1].charAt(0)}.`;
  })();

  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant/80">
      <div
        className={`${maxWidthClass} mx-auto px-page-margin md:px-gutter-lg py-3 md:py-3.5 flex items-center justify-between gap-4 lg:gap-8`}
      >
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="flex items-center gap-2.5 text-left min-w-0 shrink-0 rounded-md cursor-pointer"
        >
          <BrandLogo size="sm" />
          <span className="font-headline text-title-md md:text-title-lg font-bold tracking-tight text-light-on-surface leading-none whitespace-nowrap">
            ไก่นำโชค
          </span>
        </button>

        {/* Zone 2: Clean typographic single-line nav links (HR visible only to verified staff) */}
        <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 font-headline text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-light-primary transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action area */}
        <div className="flex items-center gap-2 shrink-0">
          {!isSignedIn ? (
            <button
              type="button"
              onClick={activeScreen === 'jobs' ? onSignIn : () => onNavigate('status')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeScreen === 'status' ? (
                <>
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                  <span>ติดตามสถานะ</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>เข้าสู่ระบบ</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              {isHrStaff ? (
                <button
                  type="button"
                  onClick={() => onNavigate(activeScreen === 'hr' ? 'jobs' : 'hr')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-md whitespace-nowrap shrink-0 hover:brightness-95 transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="md:hidden">HR</span>
                  <span className="hidden md:inline">ฝ่ายบุคคล (HR)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('status')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-headline text-label-md text-light-on-surface whitespace-nowrap shrink-0 hover:border-light-primary transition cursor-pointer"
                >
                  <User className="w-4 h-4 text-light-primary shrink-0" />
                  <span className="md:hidden">{shortName}</span>
                  <span className="hidden md:inline max-w-[140px] truncate">{labelName}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact mobile/tablet navigation row */}
      <nav
        aria-label="สลับหน้าจอ"
        className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface-container-low px-page-margin py-1 flex items-center gap-4 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative inline-flex items-center gap-1 py-2 font-headline text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
            >
              {item.id === 'jobs' && <Briefcase className="w-3.5 h-3.5" />}
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-light-primary transition-opacity duration-150 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </header>
  );
}
