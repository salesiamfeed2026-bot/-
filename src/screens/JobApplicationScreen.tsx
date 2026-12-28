import { ChangeEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  History,
  Mail,
  Phone,
  Scale,
  ShieldPlus,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  ApplicantRecord,
  JobPosting,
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
    age: number;
    phone: string;
    email: string;
    availability: string;
    expectedSalary: string;
    experienceSummary: string;
    resumeFileName: string;
    resumeFileSize: string;
  }) => Promise<ApplicantRecord>;
  onGoToStatus: () => void;
  onGoToJobs: () => void;
}

type StepNumber = 1 | 2 | 3;

export function JobApplicationScreen({
  jobs,
  selectedJobTitle,
  defaultFullName = '',
  defaultEmail = '',
  onSelectJobTitle,
  onSubmitApplication,
  onGoToStatus,
  onGoToJobs,
}: JobApplicationScreenProps) {
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [fullName, setFullName] = useState(defaultFullName);
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [availability, setAvailability] = useState(AVAILABILITY_OPTIONS[0]);
  const [expectedSalary, setExpectedSalary] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFileSize, setResumeFileSize] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ApplicantRecord | null>(null);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.title === selectedJobTitle) ?? jobs[0],
    [jobs, selectedJobTitle]
  );

  if (!selectedJob) {
    return (
      <main className="flex-1 w-full max-w-3xl mx-auto px-page-margin md:px-gutter-lg py-section flex flex-col items-center justify-center text-center gap-4">
        <div className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 flex flex-col items-center gap-3">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            ยังไม่มีตำแหน่งงานที่เปิดรับสมัคร
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            กรุณาตรวจสอบอีกครั้งภายหลัง หรือเพิ่มตำแหน่งงานใหม่ในหน้าฝ่ายบุคคล (HR)
          </p>
          <button
            type="button"
            onClick={onGoToJobs}
            className="mt-2 inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            กลับหน้าตำแหน่งงาน
          </button>
        </div>
      </main>
    );
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setValidationError('ไฟล์มีขนาดเกิน 5 MB กรุณาเลือกไฟล์ขนาดเล็กกว่า');
      return;
    }
    setValidationError('');
    setResumeFileName(file.name);
    const sizeKb = file.size / 1024;
    setResumeFileSize(
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(sizeKb))} KB`
    );
  };

  const validateStep1 = () => {
    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length > 160) {
      setValidationError('กรุณากรอกชื่อ-นามสกุล (ไม่เกิน 160 ตัวอักษร)');
      return false;
    }
    if (nickname.trim().length > 60) {
      setValidationError('ชื่อเล่นต้องไม่เกิน 60 ตัวอักษร');
      return false;
    }
    const ageNum = Number(age);
    if (!age.trim() || Number.isNaN(ageNum) || ageNum < 15 || ageNum > 80) {
      setValidationError('กรุณากรอกอายุที่ถูกต้อง (15 - 80 ปี)');
      return false;
    }
    const trimmedPhone = phone.trim();
    if (trimmedPhone.length < 6 || trimmedPhone.length > 32) {
      setValidationError('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (6 - 32 ตัวอักษร)');
      return false;
    }
    const trimmedEmail = email.trim();
    if (
      trimmedEmail.length < 5 ||
      trimmedEmail.length > 160 ||
      !trimmedEmail.includes('@')
    ) {
      setValidationError('กรุณากรอกอีเมลติดต่อกลับที่ถูกต้อง');
      return false;
    }
    setValidationError('');
    return true;
  };

  const goToStep = (step: StepNumber) => {
    if (submittedRecord) return;
    if (step > 1 && !validateStep1()) {
      setCurrentStep(1);
      return;
    }
    setValidationError('');
    setCurrentStep(step);
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      if (!expectedSalary.trim()) {
        setExpectedSalary(selectedJob.defaultExpectedSalary);
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setValidationError('');
      setCurrentStep(3);
    } else {
      if (!consentChecked) {
        setValidationError('กรุณากดยืนยันความถูกต้องของข้อมูลและยินยอมให้ใช้ข้อมูลก่อนส่งใบสมัคร');
        return;
      }
      setValidationError('');
      setSubmitting(true);
      try {
        const created = await onSubmitApplication({
          jobId: selectedJob.id,
          jobTitle: selectedJob.title,
          fullName: fullName.trim(),
          nickname: nickname.trim(),
          age: Number(age) || 20,
          phone: phone.trim(),
          email: email.trim(),
          availability,
          expectedSalary: expectedSalary.trim() || selectedJob.defaultExpectedSalary,
          experienceSummary: experienceSummary.trim(),
          resumeFileName,
          resumeFileSize,
        });
        setSubmittedRecord(created);
      } catch {
        setValidationError('ไม่สามารถส่งใบสมัครได้ กรุณาลองใหม่อีกครั้ง');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setCurrentStep(1);
    setValidationError('');
  };

  const nextLabel = submitting
    ? 'กำลังส่งใบสมัคร...'
    : currentStep === 1
      ? 'ถัดไป: ประสบการณ์และเอกสาร'
      : currentStep === 2
        ? 'ถัดไป: ตรวจสอบข้อมูล'
        : 'ส่งใบสมัครงาน';

  return (
    <>
      <main className="flex-1 w-full max-w-3xl mx-auto px-page-margin md:px-gutter-lg pt-gutter-lg md:py-section pb-28 md:pb-section flex flex-col gap-gutter-lg">
        {/* Heading & Position Selector */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1 md:gap-1.5">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              ใบสมัครงานออนไลน์
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
              <span className="md:hidden">
                กรอกข้อมูลเพียง 3 ขั้นตอน ทีมงานจะติดต่อกลับภายใน 2 วันทำการ
              </span>
              <span className="hidden md:inline">
                ร่วมเป็นส่วนหนึ่งของครอบครัวไก่นำโชค กรอกข้อมูล 3 ขั้นตอน ทีมงานติดต่อกลับภายใน 2 วันทำการ
              </span>
            </p>
          </div>

          {/* Position Selector Card */}
          <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-4 md:p-6 flex flex-col gap-3 md:gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-end">
              <label className="md:col-span-2 flex flex-col gap-1.5 w-full">
                <span className="font-headline text-label-lg text-light-on-surface">
                  ตำแหน่งที่ต้องการสมัคร <span className="text-light-primary">*</span>
                </span>
                <select
                  id="position-select"
                  value={selectedJob.title}
                  disabled={Boolean(submittedRecord)}
                  onChange={(e) => onSelectJobTitle(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none disabled:opacity-70"
                >
                  {jobs.map((job) => (
                    <option key={job.id} value={job.title}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="hidden md:flex items-center gap-2 px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant min-h-[48px]">
                <Banknote className="w-[18px] h-[18px] text-light-primary shrink-0" />
                <span className="font-label text-label-md tabular-nums text-light-on-surface whitespace-nowrap">
                  {selectedJob.salaryShort}
                </span>
              </div>
            </div>

            {/* Mobile Salary Strip */}
            <div className="flex md:hidden items-center gap-2 text-light-on-surface-variant">
              <Banknote className="w-4 h-4 text-light-primary shrink-0" />
              <span className="font-label text-label-md tabular-nums">
                รายได้ {selectedJob.salaryRange} • ประกันสังคมและอื่นๆ ตามกฎหมายกำหนด
              </span>
            </div>

            {/* Desktop Benefits Strip */}
            <div className="hidden md:flex flex-wrap items-center gap-5 text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                <ShieldPlus className="w-4 h-4 text-light-primary shrink-0" />
                <span>ประกันสังคม</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                <Scale className="w-4 h-4 text-light-primary shrink-0" />
                <span>สวัสดิการอื่นๆ ตามกฎหมายกำหนด</span>
              </span>
            </div>
          </article>
        </section>

        {/* Multi-Step Wizard Tabs */}
        <section className="flex flex-col gap-gutter-md md:gap-gutter-lg">
          <div
            role="tablist"
            aria-label="ขั้นตอนการสมัครงาน"
            className="grid grid-cols-3 gap-1.5 md:gap-2 p-1.5 rounded-full bg-light-surface-container"
          >
            {[
              { step: 1 as StepNumber, icon: User, desktop: '1. ข้อมูลส่วนตัว', mobile: '1. ข้อมูล' },
              {
                step: 2 as StepNumber,
                icon: History,
                desktop: '2. ประสบการณ์และเอกสาร',
                mobile: '2. ประสบการณ์',
              },
              {
                step: 3 as StepNumber,
                icon: ClipboardCheck,
                desktop: '3. ตรวจสอบและส่ง',
                mobile: '3. ยืนยัน',
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = currentStep === tab.step;
              return (
                <button
                  key={tab.step}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  disabled={Boolean(submittedRecord)}
                  onClick={() => goToStep(tab.step)}
                  className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 py-2 md:py-3 px-2 md:px-4 rounded-full font-headline text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="md:hidden">{tab.mobile}</span>
                  <span className="hidden md:inline truncate">{tab.desktop}</span>
                </button>
              );
            })}
          </div>

          {validationError && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-4 py-3 font-body text-body-md"
            >
              {validationError}
            </div>
          )}

          {/* Step 1: Personal Information */}
          {currentStep === 1 && !submittedRecord && (
            <div role="tabpanel">
              <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-8 flex flex-col gap-5 md:gap-6">
                <header className="flex flex-col gap-1">
                  <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
                    ข้อมูลส่วนตัวผู้สมัคร
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    <span className="md:hidden">กรอกข้อมูลจริงเพื่อใช้ติดต่อนัดสัมภาษณ์</span>
                    <span className="hidden md:inline">
                      กรอกข้อมูลติดต่อเบื้องต้นเพื่อให้ฝ่ายบุคคลติดต่อนัดสัมภาษณ์
                    </span>
                  </p>
                </header>

                <div className="grid grid-cols-2 gap-3 md:gap-5">
                  <label className="col-span-2 flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      ชื่อ-นามสกุล <span className="text-light-primary">*</span>
                    </span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="เช่น สมชาย ใจดี"
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      ชื่อเล่น
                    </span>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="เช่น ต้น"
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      อายุ (ปี) <span className="text-light-primary">*</span>
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={15}
                      max={80}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="25"
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="col-span-2 md:col-span-1 flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      เบอร์โทรศัพท์ <span className="text-light-primary">*</span>
                    </span>
                    <div className="relative flex items-center">
                      <Phone
                        aria-hidden="true"
                        className="w-5 h-5 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="08X-XXX-XXXX"
                        className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="col-span-2 md:col-span-1 flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      อีเมลติดต่อกลับ <span className="text-light-primary">*</span>
                    </span>
                    <div className="relative flex items-center">
                      <Mail
                        aria-hidden="true"
                        className="w-5 h-5 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                      />
                      <input
                        type="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com"
                        className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                      />
                    </div>
                  </label>
                </div>
              </article>
            </div>
          )}

          {/* Step 2: Experience & Resume */}
          {currentStep === 2 && !submittedRecord && (
            <div role="tabpanel">
              <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-8 flex flex-col gap-5 md:gap-6">
                <header className="flex flex-col gap-1">
                  <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
                    ประสบการณ์และเอกสารแนบ
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    <span className="md:hidden">ระบุความพร้อมเริ่มงานและแนบเรซูเม่ (ถ้ามี)</span>
                    <span className="hidden md:inline">
                      ระบุความพร้อมเริ่มงาน รายได้ที่คาดหวัง และแนบเรซูเม่ (ถ้ามี)
                    </span>
                  </p>
                </header>

                <div className="flex flex-col gap-4 md:gap-5">
                  <div className="flex flex-col gap-2">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      ช่วงเวลาที่พร้อมเริ่มงาน
                    </span>
                    <div className="flex flex-wrap gap-2 md:gap-2.5">
                      {AVAILABILITY_OPTIONS.map((option) => {
                        const isSelected = availability === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setAvailability(option)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                              isSelected
                                ? 'bg-light-surface-variant border-light-primary text-light-primary'
                                : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1.5 w-full md:max-w-sm">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      เงินเดือนที่คาดหวัง (บาท/เดือน)
                    </span>
                    <div className="relative flex items-center">
                      <Banknote
                        aria-hidden="true"
                        className="w-5 h-5 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={expectedSalary}
                        onChange={(e) => setExpectedSalary(e.target.value)}
                        placeholder="เช่น 16,000"
                        className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      ประสบการณ์ทำงานที่ผ่านมา
                    </span>
                    <textarea
                      rows={3}
                      value={experienceSummary}
                      onChange={(e) => setExperienceSummary(e.target.value)}
                      placeholder="เล่าประสบการณ์สั้นๆ หรือจุดเด่นของคุณ"
                      className="w-full p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <div className="flex flex-col gap-2">
                    <span className="font-headline text-label-lg text-light-on-surface">
                      แนบเรซูเม่ / ประวัติย่อ
                    </span>
                    <label className="flex flex-col items-center justify-center gap-2 p-5 md:p-6 rounded-md border border-dashed border-light-outline bg-light-surface-container-low cursor-pointer hover:bg-light-surface-container transition-colors duration-state-change">
                      <Upload className="w-7 h-7 md:w-8 md:h-8 text-light-primary" />
                      <span className="font-headline text-label-lg text-light-on-surface text-center">
                        <span className="md:hidden">แตะเพื่อเลือกไฟล์ PDF หรือรูปภาพ</span>
                        <span className="hidden md:inline">คลิกเพื่ออัปโหลดไฟล์ PDF หรือรูปภาพ</span>
                      </span>
                    <span className="font-label text-label-md text-light-on-surface-variant text-center">
                      รองรับไฟล์ .pdf, .jpg, .png (ระบบบันทึกชื่อไฟล์อ้างอิง โปรดนำเอกสารตัวจริงมาวันสัมภาษณ์)
                    </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="sr-only"
                        onChange={handleFileChange}
                      />
                    </label>

                    {resumeFileName && (
                      <div className="flex items-center justify-between gap-2 px-3.5 md:px-4 py-2.5 md:py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                        <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
                          <FileText className="w-[18px] h-[18px] md:w-5 md:h-5 text-light-primary shrink-0" />
                          <span className="font-label text-label-md text-light-on-surface truncate">
                            {resumeFileName}
                          </span>
                          {resumeFileSize && (
                            <span className="hidden sm:inline font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                              ({resumeFileSize})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-label text-label-sm text-success">พร้อมส่ง</span>
                          <button
                            type="button"
                            aria-label="ลบไฟล์แนบ"
                            onClick={() => {
                              setResumeFileName('');
                              setResumeFileSize('');
                            }}
                            className="p-1 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          )}

          {/* Step 3: Review & Submit or Success State */}
          {currentStep === 3 && !submittedRecord && (
            <div role="tabpanel">
              <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-8 flex flex-col gap-5 md:gap-6">
                <header className="flex flex-col gap-1">
                  <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
                    ตรวจสอบข้อมูลก่อนส่ง
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    กรุณาตรวจทานข้อมูลให้ถูกต้องก่อนกดส่งใบสมัคร
                  </p>
                </header>

                <dl className="grid grid-cols-2 gap-3 md:gap-4 p-4 md:p-5 rounded-md bg-light-surface-container-low">
                  <div className="col-span-2 flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      ตำแหน่งที่สมัคร
                    </dt>
                    <dd className="font-headline text-title-md md:text-title-lg text-light-primary">
                      {selectedJob.title}
                    </dd>
                  </div>
                  <div className="col-span-2 h-px bg-light-outline-variant" />
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      ชื่อผู้สมัคร
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface">
                      {nickname.trim() ? `${fullName.trim()} (${nickname.trim()})` : fullName.trim()}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      เบอร์โทรศัพท์
                    </dt>
                    <dd className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {phone.trim()}
                    </dd>
                  </div>
                  <div className="col-span-2 md:col-span-1 flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      อีเมล
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface break-all">
                      {email.trim()}
                    </dd>
                  </div>
                  <div className="col-span-2 md:col-span-1 flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      ความพร้อมเริ่มงาน
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface">
                      {availability}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      เงินเดือนที่คาดหวัง
                    </dt>
                    <dd className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {expectedSalary || selectedJob.defaultExpectedSalary} บาท/เดือน
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      ไฟล์เรซูเม่
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface truncate">
                      {resumeFileName || 'ไม่ได้แนบไฟล์'}
                    </dd>
                  </div>
                  <div className="col-span-2 flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      ประสบการณ์ทำงานที่ผ่านมา
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface whitespace-pre-line">
                      {experienceSummary.trim() || 'ไม่ได้ระบุเพิ่มเติม'}
                    </dd>
                  </div>
                </dl>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded-sm border-light-outline text-light-primary accent-[#A1000C] focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    ข้าพเจ้ายืนยันว่าข้อมูลทั้งหมดเป็นความจริง และยินยอมให้บริษัท ไก่นำโชค ใช้ข้อมูลเพื่อการพิจารณาคัดเลือกบุคลากร
                  </span>
                </label>
              </article>
            </div>
          )}

          {/* Success Confirmation State */}
          {submittedRecord && (
            <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 md:p-8 flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 md:w-9 md:h-9" />
              </div>
              <div className="flex flex-col gap-1.5 max-w-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  ส่งใบสมัครเรียบร้อยแล้ว!
                </h2>
                <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant">
                  ขอบคุณที่สนใจร่วมงานกับไก่นำโชค ฝ่ายบุคคลจะติดต่อกลับทางโทรศัพท์ภายใน 2 วันทำการ
                </p>
              </div>
              <div className="px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                  เลขที่ใบสมัคร: {submittedRecord.id}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onGoToStatus}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-5 h-5" />
                  <span>ติดตามสถานะใบสมัคร</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span>สมัครตำแหน่งอื่น</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToJobs}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 font-headline text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  กลับหน้าตำแหน่งงาน
                </button>
              </div>
            </article>
          )}

          {/* Inline Desktop Action Row */}
          {!submittedRecord && (
            <div className="hidden md:flex items-center justify-between gap-4 pt-2">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep((currentStep - 1) as StepNumber)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>ย้อนกลับ</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
              >
                <span>{nextLabel}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      {!submittedRecord && (
        <footer className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-3">
          <div className="flex items-center gap-3">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => goToStep((currentStep - 1) as StepNumber)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low shrink-0 cursor-pointer"
              >
                <span>ย้อนกลับ</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg transition-colors duration-state-change hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
            >
              <span className="truncate">{nextLabel}</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </footer>
      )}
    </>
  );
}
