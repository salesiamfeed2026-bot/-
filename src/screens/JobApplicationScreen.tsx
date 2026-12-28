import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Phone,
  Scale,
  Send,
  ShieldPlus,
  Upload,
} from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  ApplicantRecord,
  JobPosting,
  isValidEmailAddress,
} from '../data/recruitment';

interface JobApplicationScreenProps {
  jobs: JobPosting[];
  selectedJobTitle: string;
  defaultFullName?: string;
  defaultEmail?: string;
  onSelectJobTitle: (title: string) => void;
  onSubmitApplication: (data: {
    jobId: string;
    jobTitle: string;
    fullName: string;
    nickname: string;
    age?: number;
    phone: string;
    email: string;
    availability: string;
    expectedSalary: string;
    experienceSummary: string;
    resumeFileName: string;
    resumeFileSize: string;
  }) => Promise<ApplicantRecord>;
  onGoToJobs: () => void;
}

export function JobApplicationScreen({
  jobs,
  selectedJobTitle,
  defaultFullName = '',
  defaultEmail = '',
  onSelectJobTitle,
  onSubmitApplication,
  onGoToJobs,
}: JobApplicationScreenProps) {
  const [fullName, setFullName] = useState(defaultFullName);
  const [phone, setPhone] = useState('');
  const [showOptional, setShowOptional] = useState(false);

  // Optional fields
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [availability, setAvailability] = useState(AVAILABILITY_OPTIONS[0]);
  const [expectedSalary, setExpectedSalary] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFileSize, setResumeFileSize] = useState('');

  // Hidden honeypot anti-spam field
  const [website, setWebsite] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ApplicantRecord | null>(null);

  const activeJob = jobs.find((j) => j.title === selectedJobTitle) ?? jobs[0];

  useEffect(() => {
    if (defaultFullName && !fullName) {
      setFullName(defaultFullName);
    }
  }, [defaultFullName, fullName]);

  useEffect(() => {
    if (defaultEmail && !email) {
      setEmail(defaultEmail);
    }
  }, [defaultEmail, email]);

  const handleFileChange = (file?: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('ขนาดไฟล์ต้องไม่เกิน 5 MB');
      return;
    }
    setResumeFileName(file.name);
    const kb = Math.round(file.size / 1024);
    setResumeFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(kb, 1)} KB`);
    setErrorMsg('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Silent drop if hidden honeypot field was filled by a bot
    if (website.trim() !== '') {
      return;
    }

    if (!activeJob) {
      setErrorMsg('ยังไม่มีตำแหน่งงานที่เปิดรับสมัครในขณะนี้');
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (trimmedName.length < 1 || trimmedName.length > 160) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลของคุณ');
      return;
    }

    if (phoneDigits.length < 9 || phoneDigits.length > 12 || trimmedPhone.length > 32) {
      setErrorMsg('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้จริง (เช่น 089-123-4567)');
      return;
    }

    let parsedAge: number | undefined;
    if (age.trim()) {
      const n = Number(age.trim());
      if (!Number.isInteger(n) || n < 15 || n > 80) {
        setErrorMsg('อายุต้องเป็นตัวเลขระหว่าง 15–80 ปี (หรือเว้นว่างไว้ได้)');
        return;
      }
      parsedAge = n;
    }

    if (email.trim() && !isValidEmailAddress(email)) {
      setErrorMsg('รูปแบบอีเมลไม่ถูกต้อง (หากไม่ต้องการระบุ สามารถเว้นว่างไว้ได้)');
      return;
    }

    setSubmitting(true);
    try {
      const record = await onSubmitApplication({
        jobId: activeJob.id,
        jobTitle: activeJob.title,
        fullName: trimmedName,
        nickname: nickname.trim().slice(0, 60),
        age: parsedAge,
        phone: trimmedPhone,
        email: email.trim().slice(0, 160),
        availability,
        expectedSalary: expectedSalary.trim().slice(0, 40),
        experienceSummary: experienceSummary.trim().slice(0, 2000),
        resumeFileName: resumeFileName.trim().slice(0, 200),
        resumeFileSize: resumeFileSize.trim().slice(0, 40),
      });
      setSubmittedRecord(record);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Submit application failed:', error);
      setErrorMsg('ไม่สามารถส่งใบสมัครได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  if (jobs.length === 0) {
    return (
      <main className="flex-1 w-full max-w-2xl mx-auto px-page-margin md:px-gutter-lg py-section">
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            ยังไม่มีตำแหน่งงานเปิดรับในขณะนี้
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            กรุณาตรวจสอบหน้าตำแหน่งงานใหม่อีกครั้งในภายหลัง
          </p>
          <button
            type="button"
            onClick={onGoToJobs}
            className="mt-2 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
            <span>กลับหน้าตำแหน่งงาน</span>
          </button>
        </section>
      </main>
    );
  }

  if (submittedRecord) {
    return (
      <main className="flex-1 w-full max-w-2xl mx-auto px-page-margin md:px-gutter-lg py-section">
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 md:p-10 flex flex-col items-center text-center gap-5">
          <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              ส่งใบสมัครเรียบร้อยแล้ว
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-md">
              ขอบคุณคุณ <span className="font-headline text-light-on-surface">{submittedRecord.fullName}</span> ฝ่ายบุคคลได้รับข้อมูลแล้วและจะติดต่อกลับตามเบอร์โทรที่แจ้งไว้ครับ
            </p>
          </div>

          <dl className="w-full max-w-md rounded-lg bg-light-surface-container-low border border-light-outline-variant/70 p-4 md:p-5 text-left flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <dt className="font-label text-label-md text-light-on-surface-variant">
                รหัสอ้างอิงใบสมัคร
              </dt>
              <dd className="font-mono text-mono-md tabular-nums text-light-primary font-semibold">
                {submittedRecord.id}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-light-outline-variant/60 pt-3">
              <dt className="font-label text-label-md text-light-on-surface-variant shrink-0">
                ตำแหน่งที่สมัคร
              </dt>
              <dd className="font-headline text-label-lg text-light-on-surface text-right">
                {submittedRecord.jobTitle}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant/60 pt-3">
              <dt className="font-label text-label-md text-light-on-surface-variant">
                เบอร์ติดต่อกลับ
              </dt>
              <dd className="font-mono text-mono-md tabular-nums text-light-on-surface">
                {submittedRecord.phone}
              </dd>
            </div>
          </dl>

          <p className="font-body text-label-md text-light-on-surface-variant">
            กรุณาเปิดเครื่องรับสายจากทีมงานร้านไก่นำโชค และนำเอกสารประจำตัวมาในวันสัมภาษณ์
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md pt-1">
            <button
              type="button"
              onClick={onGoToJobs}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span>ดูตำแหน่งงานอื่น</span>
              <ArrowRight className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setErrorMsg('');
                setPhone('');
                setNickname('');
                setAge('');
                setExpectedSalary('');
                setExperienceSummary('');
                setResumeFileName('');
                setResumeFileSize('');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              สมัครตำแหน่งอื่นเพิ่ม
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-page-margin md:px-gutter-lg py-6 md:py-10 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onGoToJobs}
          className="self-start inline-flex items-center gap-1.5 font-headline text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปเลือกตำแหน่งงาน</span>
        </button>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            สมัครงานด่วนกับไก่นำโชค
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            ไม่ต้องสมัครสมาชิก กรอกเพียงชื่อและเบอร์โทร แล้วรอฝ่ายบุคคลติดต่อกลับได้เลยครับ
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-sm text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <ShieldPlus className="w-4 h-4 text-light-primary shrink-0" />
              <span>ประกันสังคม</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Scale className="w-4 h-4 text-light-primary shrink-0" />
              <span>สวัสดิการอื่นๆ ตามกฎหมายกำหนด</span>
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-8 flex flex-col gap-5"
      >
        {/* Honeypot anti-spam field */}
        <div className="sr-only" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>

        {/* Required fields */}
        <label className="flex flex-col gap-1.5">
          <span className="font-headline text-label-lg text-light-on-surface">
            ตำแหน่งที่ต้องการสมัคร <span className="text-light-primary">*</span>
          </span>
          <select
            value={activeJob?.title ?? ''}
            onChange={(e) => onSelectJobTitle(e.target.value)}
            className="w-full min-h-[50px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.title}>
                {job.title} ({job.salaryShort})
              </option>
            ))}
          </select>
          {activeJob && (
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {activeJob.employmentType} · {activeJob.branches} · {activeJob.salaryRange}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-headline text-label-lg text-light-on-surface">
            ชื่อ-นามสกุล <span className="text-light-primary">*</span>
          </span>
          <input
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="เช่น สมชาย ใจดี"
            className="w-full min-h-[50px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-headline text-label-lg text-light-on-surface">
            เบอร์โทรศัพท์ติดต่อกลับ <span className="text-light-primary">*</span>
          </span>
          <div className="relative flex items-center">
            <Phone
              aria-hidden="true"
              className="w-4 h-4 absolute left-4 text-light-on-surface-variant pointer-events-none"
            />
            <input
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="089-123-4567"
              className="w-full min-h-[50px] pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            ฝ่ายบุคคลจะโทรติดต่อกลับตามหมายเลขนี้เท่านั้น และข้อมูลจะไม่ถูกเผยแพร่ต่อสาธารณะ
          </span>
        </label>

        {/* Optional details collapsible */}
        <div className="border-t border-light-outline-variant/70 pt-4 flex flex-col gap-4">
          <button
            type="button"
            aria-expanded={showOptional}
            onClick={() => setShowOptional((prev) => !prev)}
            className="flex items-center justify-between gap-2 text-left font-headline text-label-lg text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
          >
            <span>รายละเอียดเพิ่มเติม (ไม่บังคับ)</span>
            {showOptional ? (
              <ChevronUp className="w-5 h-5 shrink-0 text-light-on-surface-variant" />
            ) : (
              <ChevronDown className="w-5 h-5 shrink-0 text-light-on-surface-variant" />
            )}
          </button>

          {showOptional && (
            <div className="flex flex-col gap-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-headline text-label-md text-light-on-surface">ชื่อเล่น</span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="เช่น เอ"
                    className="w-full min-h-[46px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-headline text-label-md text-light-on-surface">
                    อายุ (ปี)
                  </span>
                  <input
                    type="number"
                    min={15}
                    max={80}
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="เช่น 25"
                    className="w-full min-h-[46px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-headline text-label-md text-light-on-surface">
                    เริ่มงานได้เมื่อไหร่
                  </span>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full min-h-[46px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-headline text-label-md text-light-on-surface">
                    เงินเดือนที่คาดหวัง (บาท)
                  </span>
                  <input
                    type="text"
                    value={expectedSalary}
                    onChange={(e) => setExpectedSalary(e.target.value)}
                    placeholder={activeJob?.defaultExpectedSalary ?? 'เช่น 16,500'}
                    className="w-full min-h-[46px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-headline text-label-md text-light-on-surface">
                  อีเมล (ถ้ามี)
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[46px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-headline text-label-md text-light-on-surface">
                  ประสบการณ์ทำงานที่ผ่านมา
                </span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  placeholder="เช่น เคยขับรถตู้ทึบส่งของ 2 ปี มีใบขับขี่รถยนต์ หรือ เคยทำร้านอาหาร..."
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-headline text-label-md text-light-on-surface">
                  แนบไฟล์เรซูเม่ (ถ้ามี)
                </span>
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low hover:border-light-primary cursor-pointer transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {resumeFileName ? (
                      <FileText className="w-5 h-5 text-light-primary shrink-0" />
                    ) : (
                      <Upload className="w-5 h-5 text-light-on-surface-variant shrink-0" />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-light-on-surface truncate">
                        {resumeFileName || 'เลือกไฟล์ PDF หรือรูปภาพ (ไม่เกิน 5 MB)'}
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {resumeFileSize || 'ระบบจะบันทึกชื่อไฟล์อ้างอิง โปรดนำเอกสารจริงมาในวันสัมภาษณ์'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-4 py-2.5 font-body text-body-md"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
        >
          <Send className="w-[18px] h-[18px] shrink-0" />
          <span>{submitting ? 'กำลังส่งใบสมัคร...' : 'ส่งใบสมัครงานทันที'}</span>
        </button>
      </form>
    </main>
  );
}
