import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ApplicantRecord,
  ApplicationStatus,
  HrStaffMember,
  INTERVIEW_LOCATIONS,
  JobPosting,
  formatThaiFullDate,
} from '../data/recruitment';
import { HrJobsManager } from '../components/HrJobsManager';
import { HrStaffManager } from '../components/HrStaffManager';

interface HrDashboardScreenProps {
  applicants: ApplicantRecord[];
  jobs: JobPosting[];
  isOwnerAdmin: boolean;
  hrStaffList: HrStaffMember[];
  onAddJob: (job: Omit<JobPosting, 'id'>) => Promise<void>;
  onUpdateJob: (job: JobPosting) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  onSeedInitialJobs: () => Promise<void>;
  onAddHrStaff: (email: string, displayName: string) => Promise<void>;
  onRemoveHrStaff: (email: string) => Promise<void>;
  onScheduleInterview: (
    id: string,
    payload: {
      interviewDate: string;
      interviewFullDate: string;
      interviewTime: string;
      interviewLocation: string;
    }
  ) => Promise<void>;
  onMarkPassed: (id: string, startDate: string, branch: string) => Promise<void>;
}

type HrFilter = 'all' | ApplicationStatus;
type HrTab = 'applicants' | 'jobs' | 'staff';

export function HrDashboardScreen({
  applicants,
  jobs,
  isOwnerAdmin,
  hrStaffList,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  onSeedInitialJobs,
  onAddHrStaff,
  onRemoveHrStaff,
  onScheduleInterview,
  onMarkPassed,
}: HrDashboardScreenProps) {
  const [activeTab, setActiveTab] = useState<HrTab>('applicants');
  const [activeStatus, setActiveStatus] = useState<HrFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingResume, setViewingResume] = useState<ApplicantRecord | null>(null);
  const [schedulingFor, setSchedulingFor] = useState<ApplicantRecord | null>(null);
  const [scheduleDate, setScheduleDate] = useState('2026-12-30');
  const [scheduleTime, setScheduleTime] = useState('14:00 น.');
  const [scheduleLocation, setScheduleLocation] = useState(INTERVIEW_LOCATIONS[0]);
  const [feedbackToast, setFeedbackToast] = useState('');
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'error'>('success');
  const [actionBusy, setActionBusy] = useState(false);

  const metrics = useMemo(() => {
    const total = applicants.length;
    const pending = applicants.filter((a) => a.status === 'pending').length;
    const interview = applicants.filter((a) => a.status === 'interview').length;
    const passed = applicants.filter((a) => a.status === 'passed').length;
    return { total, pending, interview, passed };
  }, [applicants]);

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applicants.filter((a) => {
      const matchStatus = activeStatus === 'all' || a.status === activeStatus;
      const matchText =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.fullName.toLowerCase().includes(q) ||
        a.nickname.toLowerCase().includes(q) ||
        a.jobTitle.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q);
      return matchStatus && matchText;
    });
  }, [applicants, activeStatus, searchQuery]);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setFeedbackTone(tone);
    setFeedbackToast(message);
    window.setTimeout(() => setFeedbackToast(''), 3800);
  };

  const handleConfirmSchedule = async () => {
    if (!schedulingFor || actionBusy) return;
    setActionBusy(true);
    const { shortDate, fullDate } = formatThaiFullDate(scheduleDate);
    try {
      await onScheduleInterview(schedulingFor.id, {
        interviewDate: shortDate,
        interviewFullDate: fullDate,
        interviewTime: scheduleTime,
        interviewLocation: scheduleLocation,
      });
      showToast(`ส่งนัดสัมภาษณ์ให้คุณ${schedulingFor.fullName} เรียบร้อยแล้ว`);
      if (viewingResume?.id === schedulingFor.id) {
        setViewingResume({
          ...viewingResume,
          status: 'interview',
          interviewDate: shortDate,
          interviewFullDate: fullDate,
          interviewTime: scheduleTime,
          interviewLocation: scheduleLocation,
        });
      }
      setSchedulingFor(null);
    } catch (error) {
      console.error('Failed to schedule interview:', error);
      showToast('ไม่สามารถบันทึกนัดสัมภาษณ์ได้ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handlePassApplicant = async (applicant: ApplicantRecord) => {
    if (actionBusy) return;
    setActionBusy(true);
    const branch = applicant.interviewLocation?.split(' (')[0] ?? 'สาขาอโศก';
    try {
      await onMarkPassed(applicant.id, '5 ม.ค. 70', branch);
      showToast(`อัปเดตสถานะคุณ${applicant.fullName} เป็นผ่านคัดเลือกแล้ว`);
      if (viewingResume?.id === applicant.id) {
        setViewingResume({
          ...viewingResume,
          status: 'passed',
          startDate: '5 ม.ค. 70',
          branch,
        });
      }
    } catch (error) {
      console.error('Failed to mark applicant passed:', error);
      showToast('ไม่สามารถอัปเดตสถานะผู้สมัครได้ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const filterOptions: { id: HrFilter; label: string }[] = [
    { id: 'all', label: `ทั้งหมด (${metrics.total})` },
    { id: 'pending', label: 'รอตรวจสอบ' },
    { id: 'interview', label: 'นัดสัมภาษณ์แล้ว' },
    { id: 'passed', label: 'ผ่านคัดเลือก' },
  ];

  const getBadge = (status: ApplicationStatus) => {
    if (status === 'interview') {
      return {
        label: 'นัดสัมภาษณ์แล้ว',
        className: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (status === 'passed') {
      return {
        label: 'ผ่านคัดเลือก',
        className: 'bg-success-container text-on-success-container',
      };
    }
    return {
      label: 'รอตรวจสอบ',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-page-margin md:px-gutter-lg py-gutter-lg md:py-section flex flex-col gap-gutter-lg">
      {/* Feedback Banner */}
      {feedbackToast && (
        <div
          role={feedbackTone === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 font-headline text-label-md ${
            feedbackTone === 'error'
              ? 'bg-light-error-container text-light-on-error-container border-light-error/25'
              : 'bg-success-container text-on-success-container border-success/20'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {feedbackTone === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            {feedbackToast}
          </span>
          <button
            type="button"
            aria-label="ปิดการแจ้งเตือน"
            onClick={() => setFeedbackToast('')}
            className={`p-1 rounded-full cursor-pointer ${
              feedbackTone === 'error'
                ? 'hover:bg-light-on-error-container/10'
                : 'hover:bg-on-success-container/10'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Heading & Tab Switcher */}
      <section className="flex flex-col gap-gutter-md md:gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-col gap-1 md:gap-1.5">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {activeTab === 'jobs' ? (
                'จัดการตำแหน่งงาน'
              ) : activeTab === 'staff' ? (
                'จัดการสิทธิ์ HR'
              ) : (
                <>
                  <span className="md:hidden">รายชื่อผู้สมัครงาน</span>
                  <span className="hidden md:inline">รายชื่อผู้สมัครงานทั้งหมด</span>
                </>
              )}
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
              {activeTab === 'jobs' ? (
                'เพิ่ม แก้ไขรายละเอียด หรือลบตำแหน่งงานที่เปิดรับสมัครได้ในหน้าเดียว'
              ) : activeTab === 'staff' ? (
                'กำหนดบัญชีอีเมลที่สามารถเข้าใช้งานระบบฝ่ายบุคคลได้'
              ) : (
                <>
                  <span className="md:hidden">
                    ตรวจสอบประวัติและนัดหมายสัมภาษณ์ผู้สมัครทุกสาขา
                  </span>
                  <span className="hidden md:inline">
                    ตรวจสอบประวัติผู้สมัคร คัดกรองคุณสมบัติ และส่งนัดสัมภาษณ์ได้ในหน้าเดียว
                  </span>
                </>
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="โหมดจัดการฝ่ายบุคคล"
            className="inline-flex flex-wrap gap-1 p-1.5 rounded-full bg-light-surface-container shrink-0 self-start md:self-auto"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'applicants'}
              onClick={() => setActiveTab('applicants')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full font-headline text-label-md whitespace-nowrap transition-colors duration-state-change cursor-pointer ${
                activeTab === 'applicants'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>ผู้สมัคร ({metrics.total})</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'jobs'}
              onClick={() => setActiveTab('jobs')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full font-headline text-label-md whitespace-nowrap transition-colors duration-state-change cursor-pointer ${
                activeTab === 'jobs'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>ตำแหน่งงาน ({jobs.length})</span>
            </button>
            {isOwnerAdmin && (
              <button
                role="tab"
                type="button"
                aria-selected={activeTab === 'staff'}
                onClick={() => setActiveTab('staff')}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full font-headline text-label-md whitespace-nowrap transition-colors duration-state-change cursor-pointer ${
                  activeTab === 'staff'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>สิทธิ์ HR</span>
              </button>
            )}
          </div>
        </div>

        {activeTab === 'applicants' && (
        <div className="grid grid-cols-3 gap-2.5 md:gap-4 items-stretch">
          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                <span className="md:hidden">รอตรวจสอบ</span>
                <span className="hidden md:inline">ผู้สมัครรอตรวจสอบ</span>
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-light-primary">
                <span className="md:hidden">{metrics.pending}</span>
                <span className="hidden md:inline">{metrics.pending} คน</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-light-surface-variant text-light-primary items-center justify-center shrink-0">
              <UserPlus className="w-[22px] h-[22px]" />
            </span>
          </article>

          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                <span className="md:hidden">นัดสัมภาษณ์</span>
                <span className="hidden md:inline">นัดสัมภาษณ์แล้ว</span>
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-light-on-surface">
                <span className="md:hidden">{metrics.interview}</span>
                <span className="hidden md:inline">{metrics.interview} คน</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container items-center justify-center shrink-0">
              <CalendarDays className="w-[22px] h-[22px]" />
            </span>
          </article>

          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                <span className="md:hidden">ผ่านคัดเลือก</span>
                <span className="hidden md:inline">ผ่านการคัดเลือก</span>
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-success">
                <span className="md:hidden">{metrics.passed}</span>
                <span className="hidden md:inline">{metrics.passed} คน</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-success-container text-on-success-container items-center justify-center shrink-0">
              <BadgeCheck className="w-[22px] h-[22px]" />
            </span>
          </article>
        </div>
        )}
      </section>

      {activeTab === 'jobs' ? (
        <HrJobsManager
          jobs={jobs}
          onAddJob={onAddJob}
          onUpdateJob={onUpdateJob}
          onDeleteJob={onDeleteJob}
          onSeedInitialJobs={onSeedInitialJobs}
          onFeedback={showToast}
        />
      ) : activeTab === 'staff' && isOwnerAdmin ? (
        <HrStaffManager
          staffList={hrStaffList}
          onAddStaff={onAddHrStaff}
          onRemoveStaff={onRemoveHrStaff}
          onFeedback={showToast}
        />
      ) : (
      <>

      {/* Search & Filter Bar */}
      <section className="flex flex-col-reverse md:flex-row md:flex-wrap md:items-center md:justify-between gap-3 md:gap-4">
        <div className="flex flex-wrap items-center gap-2 md:gap-2.5" role="group" aria-label="กรองสถานะผู้สมัคร">
          {filterOptions.map((option) => {
            const isSelected = activeStatus === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveStatus(option.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 md:px-4 py-2 rounded-full border font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                  isSelected
                    ? 'bg-light-surface-variant border-light-primary text-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center w-full md:max-w-xs">
          <Search
            aria-hidden="true"
            className="w-5 h-5 absolute left-3.5 md:left-4 text-light-on-surface-variant pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อ หรือตำแหน่ง..."
            className="w-full min-h-[48px] md:min-h-[44px] pl-11 pr-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>
      </section>

      {/* Applicant Cards */}
      {filteredApplicants.length === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 md:p-12 flex flex-col items-center text-center gap-3">
          <p className="font-headline text-title-lg text-light-on-surface">
            ไม่พบรายชื่อผู้สมัครที่ตรงกับเงื่อนไข
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            ลองเปลี่ยนตัวกรองสถานะ หรือล้างคำค้นหาเพื่อดูรายชื่อทั้งหมด
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveStatus('all');
              setSearchQuery('');
            }}
            className="mt-1 inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            แสดงรายชื่อทั้งหมด
          </button>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md">
          {filteredApplicants.map((applicant) => {
            const badge = getBadge(applicant.status);
            const displayName = applicant.nickname
              ? `${applicant.fullName} (${applicant.nickname})`
              : applicant.fullName;

            const pendingParts = [
              applicant.experienceYearsLabel,
              applicant.availability,
              applicant.expectedSalary ? `เงินเดือนที่คาดหวัง ${applicant.expectedSalary} บาท` : '',
              `โทร ${applicant.phone}`,
            ].filter(Boolean);

            const summaryLine =
              applicant.status === 'interview'
                ? `นัดสัมภาษณ์ ${applicant.interviewDate ?? '30 ธ.ค. 69'} เวลา ${
                    applicant.interviewTime ?? '10:30 น.'
                  }${
                    applicant.interviewLocation
                      ? ` (${applicant.interviewLocation.split(' (')[0]})`
                      : ''
                  }${applicant.interviewConfirmed ? ' • ยืนยันเข้าร่วมแล้ว' : ''} • โทร ${
                    applicant.phone
                  }`
                : applicant.status === 'passed'
                  ? `กำหนดเริ่มงาน ${applicant.startDate ?? '2 ม.ค. 70'} • ${
                      applicant.branch ?? 'สาขาลาดพร้าว'
                    } • โทร ${applicant.phone}`
                  : pendingParts.join(' • ');

            return (
              <article
                key={applicant.id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3.5 md:gap-6"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-start md:items-center justify-between md:justify-start gap-2 md:gap-3">
                    <div className="flex flex-col md:flex-row md:items-center gap-0.5 md:gap-3 min-w-0">
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {applicant.id}
                      </span>
                      <span className="md:hidden font-headline text-title-lg text-light-on-surface">
                        {displayName}
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-headline text-label-sm whitespace-nowrap shrink-0 ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  {/* Desktop Title */}
                  <h2 className="hidden md:block font-headline text-title-lg text-light-on-surface">
                    {displayName} • {applicant.jobTitle}
                  </h2>

                  {/* Mobile Job Subtitle */}
                  <span className="md:hidden font-headline text-label-lg text-light-primary">
                    {applicant.jobTitle}
                  </span>

                  <p className="font-body text-body-md tabular-nums text-light-on-surface-variant">
                    {summaryLine}
                  </p>
                </div>

                {/* Action Buttons */}
                <div
                  className={`grid gap-2.5 md:flex md:items-center shrink-0 ${
                    applicant.status === 'passed' ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setViewingResume(applicant)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <FileText className="w-[18px] h-[18px] shrink-0" />
                    <span>ดูเรซูเม่</span>
                  </button>

                  {applicant.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSchedulingFor(applicant);
                        setScheduleDate('2026-12-30');
                        setScheduleTime('14:00 น.');
                        setScheduleLocation(INTERVIEW_LOCATIONS[0]);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <CalendarDays className="w-[18px] h-[18px] shrink-0" />
                      <span>นัดสัมภาษณ์</span>
                    </button>
                  )}

                  {applicant.status === 'interview' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handlePassApplicant(applicant)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-success-container text-on-success-container font-headline text-label-md hover:brightness-95 disabled:opacity-60 whitespace-nowrap transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-[18px] h-[18px] shrink-0" />
                      <span>ผ่านสัมภาษณ์</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Subtle Footer Utility */}
      </>
      )}

      <footer className="pt-4 border-t border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-3 text-light-on-surface-variant">
        <span className="font-label text-label-sm">
          ข้อมูลทั้งหมดจัดเก็บอย่างปลอดภัยในฐานข้อมูล Firestore และจำกัดสิทธิ์เฉพาะเจ้าหน้าที่ฝ่ายบุคคลที่ได้รับอนุญาต
        </span>
      </footer>

      {/* Resume Preview Modal */}
      {viewingResume && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={() => setViewingResume(null)}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 md:p-7 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                    {viewingResume.id}
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full font-headline text-label-sm ${
                      getBadge(viewingResume.status).className
                    }`}
                  >
                    {getBadge(viewingResume.status).label}
                  </span>
                </div>
                <h2
                  id="resume-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  {viewingResume.fullName}
                  {viewingResume.nickname ? ` (${viewingResume.nickname})` : ''}
                </h2>
                <span className="font-headline text-label-lg text-light-primary">
                  {viewingResume.jobTitle}
                </span>
              </div>
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                onClick={() => setViewingResume(null)}
                className="p-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-light-surface-container-low">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-light-primary shrink-0" />
                <div className="flex flex-col">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    เบอร์โทรศัพท์
                  </dt>
                  <dd className="font-mono text-mono-md tabular-nums text-light-on-surface">
                    {viewingResume.phone}
                  </dd>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-light-primary shrink-0" />
                <div className="flex flex-col min-w-0">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">อีเมล</dt>
                  <dd className="font-body text-body-md text-light-on-surface truncate">
                    {viewingResume.email || 'ไม่ได้ระบุ'}
                  </dd>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-light-on-surface-variant">อายุ</dt>
                <dd className="font-body text-body-md tabular-nums text-light-on-surface">
                  {viewingResume.age ? `${viewingResume.age} ปี` : 'ไม่ได้ระบุ'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  ความพร้อมเริ่มงาน
                </dt>
                <dd className="font-body text-body-md text-light-on-surface">
                  {viewingResume.availability || 'ไม่ได้ระบุ'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  เงินเดือนที่คาดหวัง
                </dt>
                <dd className="font-mono text-mono-md tabular-nums text-light-on-surface">
                  {viewingResume.expectedSalary
                    ? `${viewingResume.expectedSalary} บาท/เดือน`
                    : 'ไม่ได้ระบุ'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  วันที่ส่งใบสมัคร
                </dt>
                <dd className="font-body text-body-md tabular-nums text-light-on-surface">
                  {viewingResume.submittedDate}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-1.5">
              <h3 className="font-headline text-label-lg text-light-on-surface">
                ประสบการณ์ทำงานที่ผ่านมา
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                {viewingResume.experienceSummary || 'ไม่ได้ระบุรายละเอียดเพิ่มเติม'}
              </p>
            </div>

            {viewingResume.status === 'interview' && (
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant/80 p-4 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-light-on-surface">
                  <Clock className="w-4 h-4 text-light-primary shrink-0" />
                  <span className="font-headline text-label-md tabular-nums">
                    {viewingResume.interviewFullDate ?? 'วันอังคารที่ 30 ธ.ค. 69'} •{' '}
                    {viewingResume.interviewTime ?? '10:30 น.'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-light-on-surface-variant">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="font-body text-body-md">
                    {viewingResume.interviewLocation ?? 'สาขาอโศก (ชั้น 2 ห้องฝ่ายบุคคล)'}
                  </span>
                </div>
                {viewingResume.interviewConfirmed && (
                  <span className="mt-1 inline-flex items-center gap-1.5 font-headline text-label-sm text-success">
                    <CheckCircle2 className="w-4 h-4" />
                    ผู้สมัครยืนยันเข้าร่วมสัมภาษณ์แล้ว
                  </span>
                )}
              </div>
            )}

            {viewingResume.resumeFileName ? (
              <div className="flex flex-col gap-1.5 px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-light-primary shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-light-on-surface truncate">
                        {viewingResume.resumeFileName}
                      </span>
                      <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                        {viewingResume.resumeFileSize || 'ไฟล์อ้างอิง'}
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    บันทึกชื่อไฟล์อ้างอิง
                  </span>
                </div>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  ระบบเก็บเฉพาะชื่อและขนาดไฟล์อ้างอิง กรุณาขอให้ผู้สมัครนำเอกสารฉบับจริงมาในวันสัมภาษณ์
                </p>
              </div>
            ) : (
              <p className="px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 font-body text-label-md text-light-on-surface-variant">
                ผู้สมัครไม่ได้แนบไฟล์เรซูเม่ (สมัครด่วนด้วยชื่อและเบอร์โทรศัพท์)
              </p>
            )}

            <footer className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-light-outline-variant/60">
              <button
                type="button"
                onClick={() => setViewingResume(null)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                ปิด
              </button>
              {viewingResume.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    setSchedulingFor(viewingResume);
                    setScheduleDate('2026-12-30');
                    setScheduleTime('14:00 น.');
                    setScheduleLocation(INTERVIEW_LOCATIONS[0]);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
                >
                  <CalendarDays className="w-[18px] h-[18px]" />
                  <span>นัดสัมภาษณ์</span>
                </button>
              )}
              {viewingResume.status === 'interview' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handlePassApplicant(viewingResume)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-success-container text-on-success-container font-headline text-label-md hover:brightness-95 disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 className="w-[18px] h-[18px]" />
                  <span>ผ่านสัมภาษณ์</span>
                </button>
              )}
            </footer>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {schedulingFor && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          onClick={() => setSchedulingFor(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2
                  id="schedule-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  นัดหมายสัมภาษณ์
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {schedulingFor.fullName} • {schedulingFor.jobTitle}
                </p>
              </div>
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                onClick={() => setSchedulingFor(null)}
                className="p-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  วันที่สัมภาษณ์
                </span>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">เวลา</span>
                <select
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                >
                  {['09:30 น.', '10:30 น.', '13:30 น.', '14:00 น.', '15:30 น.', '16:30 น.'].map(
                    (slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  สถานที่สัมภาษณ์
                </span>
                <select
                  value={scheduleLocation}
                  onChange={(e) => setScheduleLocation(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                >
                  {INTERVIEW_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <footer className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSchedulingFor(null)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleConfirmSchedule}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                <CalendarDays className="w-[18px] h-[18px]" />
                <span>{actionBusy ? 'กำลังบันทึก...' : 'ยืนยันนัดหมาย'}</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
}
