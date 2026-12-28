import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { isValidEmailAddress } from '../data/recruitment';

export type AuthGateMode = 'applicant' | 'hr-login' | 'hr-denied' | 'unverified';

interface AuthGateCardProps {
  mode: AuthGateMode;
  currentEmail?: string | null;
  busy?: boolean;
  error?: string;
  notice?: string;
  onSignInGoogle: () => Promise<void>;
  onSignInEmail?: (email: string, password: string) => Promise<void>;
  onSignUpEmail?: (email: string, password: string, displayName: string) => Promise<void>;
  onResetPassword?: (email: string) => Promise<void>;
  onResendVerification?: () => Promise<void>;
  onRefreshVerification?: () => Promise<void>;
  onSignOut?: () => Promise<void>;
  onBackToJobs: () => void;
}

type AuthFormTab = 'login' | 'signup';

export function AuthGateCard({
  mode,
  currentEmail,
  busy = false,
  error,
  notice,
  onSignInGoogle,
  onSignInEmail,
  onSignUpEmail,
  onResetPassword,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onBackToJobs,
}: AuthGateCardProps) {
  const [formTab, setFormTab] = useState<AuthFormTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const isDenied = mode === 'hr-denied';
  const isHrLogin = mode === 'hr-login';
  const isUnverified = mode === 'unverified';
  const displayError = localError || error;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmailAddress(normalizedEmail)) {
      setLocalError('กรุณากรอกอีเมลให้ถูกต้อง เช่น name@example.com');
      return;
    }

    if (password.length < 6) {
      setLocalError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (formTab === 'signup') {
      if (!displayName.trim()) {
        setLocalError('กรุณากรอกชื่อ-นามสกุล หรือชื่อผู้ใช้งาน');
        return;
      }
      if (onSignUpEmail) {
        await onSignUpEmail(normalizedEmail, password, displayName.trim());
      }
      return;
    }

    if (onSignInEmail) {
      await onSignInEmail(normalizedEmail, password);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmailAddress(normalizedEmail)) {
      setLocalError('กรุณากรอกอีเมลของคุณในช่องด้านบนก่อนกดลืมรหัสผ่าน');
      return;
    }
    if (onResetPassword) {
      await onResetPassword(normalizedEmail);
    }
  };

  return (
    <main className="flex-1 w-full max-w-xl mx-auto px-page-margin md:px-gutter-lg py-section flex items-center justify-center">
      <section className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 md:p-8 flex flex-col items-center text-center gap-5">
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center ${
            isDenied
              ? 'bg-light-error-container text-light-on-error-container'
              : isUnverified
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : isHrLogin
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-variant text-light-primary'
          }`}
        >
          {isDenied ? (
            <ShieldAlert className="w-7 h-7" />
          ) : isUnverified ? (
            <MailCheck className="w-7 h-7" />
          ) : isHrLogin ? (
            <ShieldCheck className="w-7 h-7" />
          ) : (
            <UserRound className="w-7 h-7" />
          )}
        </div>

        <div className="flex flex-col gap-1.5 max-w-md">
          <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
            {isDenied
              ? 'บัญชีนี้ไม่มีสิทธิ์เข้าถึงระบบฝ่ายบุคคล'
              : isUnverified
                ? 'กรุณายืนยันอีเมลของคุณก่อนใช้งาน'
                : isHrLogin
                  ? 'เข้าสู่ระบบสำหรับพนักงาน (HR)'
                  : 'เข้าสู่ระบบเพื่อดำเนินการต่อ'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isDenied
              ? `บัญชี ${currentEmail ?? ''} ไม่ได้อยู่ในรายชื่อเจ้าหน้าที่ฝ่ายบุคคล (HR) กรุณาสลับไปใช้บัญชีที่ได้รับสิทธิ์หรือกลับไปหน้าตำแหน่งงาน`
              : isUnverified
                ? `เราส่งลิงก์ยืนยันไปที่ ${currentEmail ?? 'อีเมลของคุณ'} แล้ว กรุณาเปิดอีเมลและกดยืนยันตัวตน จากนั้นกดปุ่มตรวจสอบด้านล่าง`
                : isHrLogin
                  ? 'เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน หรือบัญชี Google ที่ได้รับอนุมัติเป็นเจ้าหน้าที่ฝ่ายบุคคลของร้านไก่นำโชค'
                  : 'เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน หรือบัญชี Google เพื่อบันทึกใบสมัครและติดตามสถานะได้อย่างปลอดภัย'}
          </p>
        </div>

        {displayError && (
          <div
            role="alert"
            className="w-full rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-4 py-2.5 font-body text-body-md text-left"
          >
            {displayError}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="w-full rounded-md bg-success-container text-on-success-container border border-success/20 px-4 py-2.5 font-body text-body-md text-left flex items-start gap-2"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {isDenied ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={onBackToJobs}
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              กลับหน้าตำแหน่งงาน
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                ออกจากระบบ / สลับบัญชี
              </button>
            )}
          </div>
        ) : isUnverified ? (
          <div className="flex flex-col gap-3 w-full">
            {onRefreshVerification && (
              <button
                type="button"
                disabled={busy}
                onClick={onRefreshVerification}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-5 h-5 shrink-0 ${busy ? 'animate-spin' : ''}`} />
                <span>{busy ? 'กำลังตรวจสอบ...' : 'ยืนยันอีเมลแล้ว ตรวจสอบอีกครั้ง'}</span>
              </button>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
              {onResendVerification && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onResendVerification}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>ส่งอีเมลยืนยันอีกครั้ง</span>
                </button>
              )}
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full sm:flex-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-headline text-label-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  ออกจากระบบ
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-4">
            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="วิธีเข้าสู่ระบบด้วยอีเมล"
              className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container"
            >
              <button
                type="button"
                role="tab"
                aria-selected={formTab === 'login'}
                onClick={() => {
                  setFormTab('login');
                  setLocalError('');
                }}
                className={`py-2 px-3 rounded-full font-headline text-label-md transition-colors cursor-pointer ${
                  formTab === 'login'
                    ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={formTab === 'signup'}
                onClick={() => {
                  setFormTab('signup');
                  setLocalError('');
                }}
                className={`py-2 px-3 rounded-full font-headline text-label-md transition-colors cursor-pointer ${
                  formTab === 'signup'
                    ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                สมัครบัญชีใหม่
              </button>
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3.5 text-left" noValidate>
              {formTab === 'signup' && (
                <label className="flex flex-col gap-1">
                  <span className="font-headline text-label-md text-light-on-surface">
                    ชื่อ-นามสกุล
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="เช่น สมชาย ใจดี"
                    autoComplete="name"
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-headline text-label-md text-light-on-surface">อีเมล</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-label-md text-light-on-surface">
                    รหัสผ่าน
                  </span>
                  {formTab === 'login' && onResetPassword && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                    >
                      ลืมรหัสผ่าน?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={formTab === 'signup' ? 'อย่างน้อย 6 ตัวอักษร (แนะนำ 8+)' : 'กรอกรหัสผ่าน'}
                    autoComplete={formTab === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full min-h-[46px] pl-4 pr-11 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 p-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="w-[18px] h-[18px] shrink-0" />
                <span>
                  {busy
                    ? 'กำลังดำเนินการ...'
                    : formTab === 'signup'
                      ? 'สร้างบัญชีด้วยอีเมล'
                      : 'เข้าสู่ระบบด้วยอีเมล'}
                </span>
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 text-light-on-surface-variant">
              <span className="flex-1 h-px bg-light-outline-variant" />
              <span className="font-label text-label-sm">หรือ</span>
              <span className="flex-1 h-px bg-light-outline-variant" />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
              <button
                type="button"
                disabled={busy}
                onClick={onSignInGoogle}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low transition-colors disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-light-primary shrink-0" />
                <span>เข้าสู่ระบบด้วย Google</span>
              </button>
              <button
                type="button"
                onClick={onBackToJobs}
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-headline text-label-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                ดูตำแหน่งงาน
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
