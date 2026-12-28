import { FormEvent, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { HrStaffMember, isValidEmailAddress, normalizeEmailKey } from '../data/recruitment';
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/firebase';

interface HrStaffManagerProps {
  staffList: HrStaffMember[];
  onAddStaff: (email: string, displayName: string) => Promise<void>;
  onRemoveStaff: (email: string) => Promise<void>;
  onFeedback: (message: string) => void;
}

export function HrStaffManager({
  staffList,
  onAddStaff,
  onRemoveStaff,
  onFeedback,
}: HrStaffManagerProps) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeEmailKey(email);
    if (!isValidEmailAddress(normalized)) {
      setError('กรุณากรอกอีเมล Google ที่ถูกต้อง');
      return;
    }
    if (normalized === BOOTSTRAP_ADMIN_EMAIL) {
      setError('อีเมลนี้เป็นผู้ดูแลระบบหลักอยู่แล้ว');
      return;
    }
    if (!displayName.trim()) {
      setError('กรุณากรอกชื่อ-นามสกุลเจ้าหน้าที่');
      return;
    }
    if (staffList.some((s) => normalizeEmailKey(s.email) === normalized)) {
      setError('อีเมลนี้มีสิทธิ์ HR อยู่ในระบบแล้ว');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await onAddStaff(normalized, displayName.trim());
      setEmail('');
      setDisplayName('');
      onFeedback(`เพิ่มสิทธิ์เจ้าหน้าที่ HR ให้กับ ${normalized} แล้ว`);
    } catch {
      setError('ไม่สามารถบันทึกสิทธิ์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (targetEmail: string) => {
    setBusy(true);
    setError('');
    try {
      await onRemoveStaff(targetEmail);
      setRemovingEmail(null);
      onFeedback(`ถอดสิทธิ์เจ้าหน้าที่ HR ของ ${targetEmail} แล้ว`);
    } catch {
      setError('ไม่สามารถลบสิทธิ์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
          จัดการสิทธิ์เจ้าหน้าที่ฝ่ายบุคคล (HR)
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          เฉพาะผู้ดูแลระบบหลักเท่านั้นที่สามารถเพิ่มหรือลบอีเมลพนักงานที่มีสิทธิ์เข้าถึงข้อมูลผู้สมัครและแก้ไขตำแหน่งงานได้
        </p>
      </div>

      {/* Add HR Staff Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-6 flex flex-col gap-4"
      >
        <h3 className="font-headline text-title-md text-light-on-surface">
          เพิ่มอีเมลพนักงาน HR
        </h3>
        {error && (
          <div
            role="alert"
            className="rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-4 py-2.5 font-body text-body-md"
          >
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <label className="flex flex-col gap-1.5">
            <span className="font-headline text-label-md text-light-on-surface">
              อีเมล Google ของพนักงาน <span className="text-light-primary">*</span>
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hr.staff@gmail.com"
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-headline text-label-md text-light-on-surface">
              ชื่อ-นามสกุล <span className="text-light-primary">*</span>
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="เช่น สมหญิง ฝ่ายบุคคล"
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{busy ? 'กำลังบันทึก...' : 'เพิ่มสิทธิ์ HR'}</span>
          </button>
        </div>
      </form>

      {/* Staff List */}
      <section className="flex flex-col gap-3">
        {/* Owner Admin */}
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-light-on-surface truncate">
                ผู้ดูแลระบบหลัก (Owner Admin)
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-variant truncate">
                {BOOTSTRAP_ADMIN_EMAIL}
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm whitespace-nowrap shrink-0">
            สิทธิ์สูงสุด
          </span>
        </article>

        {/* Delegated HR Staff */}
        {staffList.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/80 p-6 text-center font-body text-body-md text-light-on-surface-variant">
            ยังไม่มีเจ้าหน้าที่ HR ที่เพิ่มไว้เพิ่มเติม (เพิ่มอีเมลพนักงานด้านบนเพื่อให้เข้าถึงหน้า HR ได้)
          </div>
        ) : (
          staffList.map((member) => (
            <article
              key={member.email}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-title-md text-light-on-surface">
                  {member.displayName}
                </span>
                <span className="font-mono text-mono-md text-light-on-surface-variant break-all">
                  {member.email}
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setRemovingEmail(member.email)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-error font-headline text-label-md hover:bg-light-error-container/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>ถอดสิทธิ์</span>
              </button>
            </article>
          ))
        )}
      </section>

      {removingEmail && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setRemovingEmail(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
          >
            <h3 className="font-headline text-headline-md text-light-on-surface">
              ยืนยันการถอดสิทธิ์ HR
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              บัญชี <span className="font-mono text-light-on-surface">{removingEmail}</span> จะไม่สามารถเข้าดูใบสมัครหรือแก้ไขตำแหน่งงานได้อีกต่อไป
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRemovingEmail(null)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRemove(removingEmail)}
                className="min-h-[44px] px-6 py-2 rounded-full bg-light-error text-light-on-error font-headline text-label-md hover:brightness-95 cursor-pointer disabled:opacity-60"
              >
                ยืนยันถอดสิทธิ์
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
