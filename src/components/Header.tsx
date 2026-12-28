import {
  BadgeCheck,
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
        : 'max-w-5xl';

  const subtitle =
    activeScreen === 'hr'
      ? 'ระบบคัดกรองใบสมัครและนัดสัมภาษณ์'
      : activeScreen === 'status'
        ? 'ศูนย์ติดตามสถานะใบสมัครงาน'
        : 'ศูนย์รับสมัครงานออนไลน์';

  const mobileSubtitle =
    activeScreen === 'hr'
      ? 'จัดการใบสมัครงาน'
      : activeScreen === 'status'
        ? 'ติดตามสถานะใบสมัคร'
        : activeScreen === 'apply'
          ? 'เปิดรับสมัครทีมงาน'
          : 'ศูนย์รับสมัครงาน';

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
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div
        className={`${maxWidthClass} mx-auto px-page-margin md:px-gutter-lg py-3 md:py-4 flex items-center justify-between gap-3 md:gap-6`}
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="flex items-center gap-3 md:gap-3.5 text-left min-w-0 shrink-0 rounded-md cursor-pointer"
        >
          <BrandLogo size="md" />
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md md:text-title-lg text-light-on-surface leading-tight whitespace-nowrap">
              {activeScreen === 'hr' ? (
                <>
                  <span className="md:hidden">ไก่นำโชค HR</span>
                  <span className="hidden md:inline">ไก่นำโชค HR Portal</span>
                </>
              ) : (
                'ไก่นำโชค'
              )}
            </span>
            <span className="font-label md:font-body text-label-sm md:text-body-md text-light-on-surface-variant whitespace-nowrap truncate">
              <span className="md:hidden">{mobileSubtitle}</span>
              <span className="hidden md:inline">{subtitle}</span>
            </span>
          </div>
        </button>

        {/* Desktop Screen Navigation (HR link only visible to verified HR staff) */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60"
        >
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3.5 py-1.5 rounded-full font-headline text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Action Area */}
        <div className="flex items-center gap-2 shrink-0">
          {!isSignedIn ? (
            <button
              type="button"
              onClick={activeScreen === 'jobs' ? onSignIn : () => onNavigate('status')}
              className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-headline text-label-sm md:text-label-md hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeScreen === 'jobs' ? (
                <>
                  <LogIn className="w-4 h-4 text-light-primary shrink-0" />
                  <span>เข้าสู่ระบบ</span>
                </>
              ) : activeScreen === 'apply' ? (
                <>
                  <BadgeCheck className="w-4 h-4 text-light-primary shrink-0" />
                  <span>รับสมัครด่วน</span>
                </>
              ) : (
                <>
                  <ClipboardCheck className="w-4 h-4 text-light-primary shrink-0" />
                  <span>ติดตามสถานะ</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              {isHrStaff ? (
                <button
                  type="button"
                  onClick={() => onNavigate(activeScreen === 'hr' ? 'jobs' : 'hr')}
                  className="inline-flex items-center gap-1 md:gap-1.5 px-3 md:px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm md:text-label-md whitespace-nowrap shrink-0 hover:brightness-95 transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                  <span className="md:hidden">HR</span>
                  <span className="hidden md:inline">ฝ่ายบุคคล (HR)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('status')}
                  className="inline-flex items-center gap-1.5 px-3 md:px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label md:font-headline text-label-sm md:text-label-md text-light-on-surface whitespace-nowrap shrink-0 hover:border-light-primary transition cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-light-primary shrink-0" />
                  <span className="md:hidden">{shortName}</span>
                  <span className="hidden md:inline max-w-[140px] truncate">{labelName}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
                className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact mobile/tablet screen switcher */}
      <nav
        aria-label="สลับหน้าจอ"
        className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface-container-low px-page-margin py-1.5 flex items-center gap-1.5 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              {item.id === 'jobs' && <Briefcase className="w-3 h-3" />}
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
