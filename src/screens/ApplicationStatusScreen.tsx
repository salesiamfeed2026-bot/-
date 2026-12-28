import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Hourglass,
  MapPin,
} from 'lucide-react';
import { ApplicantRecord, ApplicationStatus } from '../data/recruitment';

interface ApplicationStatusScreenProps {
  applications: ApplicantRecord[];
  onConfirmInterview: (id: string) => void;
  onGoToJobs: () => void;
}

type StatusFilter = 'all' | ApplicationStatus;

export function ApplicationStatusScreen({
  applications,
  onConfirmInterview,
  onGoToJobs,
}: ApplicationStatusScreenProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');

  const counts = useMemo(() => {
    const total = applications.length;
    const interview = applications.filter((a) => a.status === 'interview').length;
    const pending = applications.filter((a) => a.status === 'pending').length;
    const passed = applications.filter((a) => a.status === 'passed').length;
    return { total, interview, pending, passed };
  }, [applications]);

  const filteredApps = useMemo(() => {
    if (filter === 'all') return applications;
    return applications.filter((a) => a.status === filter);
  }, [applications, filter]);

  const filterOptions: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: `ทั้งหมด (${counts.total})` },
    { id: 'interview', label: 'นัดสัมภาษณ์' },
    { id: 'pending', label: 'กำลังพิจารณา' },
    ...(counts.passed > 0 ? [{ id: 'passed' as StatusFilter, label: 'ผ่านคัดเลือก' }] : []),
  ];

  const getStatusBadge = (status: ApplicationStatus) => {
    if (status === 'interview') {
      return {
        label: 'นัดสัมภาษณ์',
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
      label: 'กำลังพิจารณา',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-page-margin md:px-gutter-lg py-gutter-lg md:py-section flex flex-col gap-gutter-lg">
      {/* Heading & Summary Metrics */}
      <section className="flex flex-col gap-gutter-md md:gap-gutter-lg">
        <div className="flex flex-col gap-1 md:gap-1.5">
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            สถานะใบสมัครของคุณ
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
            <span className="md:hidden">
              ตรวจสอบความคืบหน้าและเวลานัดสัมภาษณ์ล่าสุดได้ทันที
            </span>
            <span className="hidden md:inline">
              ติดตามความคืบหน้าการคัดเลือกและยืนยันเวลานัดสัมภาษณ์กับทีมงานไก่นำโชค
            </span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 md:gap-4 items-stretch">
          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                <span className="md:hidden">ยื่นสมัครแล้ว</span>
                <span className="hidden md:inline">ใบสมัครทั้งหมด</span>
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-light-on-surface">
                <span className="md:hidden">{counts.total}</span>
                <span className="hidden md:inline">{counts.total} ตำแหน่ง</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface-variant items-center justify-center shrink-0">
              <FileText className="w-[22px] h-[22px]" />
            </span>
          </article>

          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                <span className="md:hidden">นัดสัมภาษณ์</span>
                <span className="hidden md:inline">รอสัมภาษณ์</span>
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-light-primary">
                <span className="md:hidden">{counts.interview}</span>
                <span className="hidden md:inline">{counts.interview} นัดหมาย</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-light-surface-variant text-light-primary items-center justify-center shrink-0">
              <CalendarCheck className="w-[22px] h-[22px]" />
            </span>
          </article>

          <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-4">
            <div className="flex flex-col gap-0.5 md:gap-1">
              <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant">
                กำลังพิจารณา
              </span>
              <span className="font-headline text-headline-md md:text-headline-lg tabular-nums text-light-on-surface">
                <span className="md:hidden">{counts.pending}</span>
                <span className="hidden md:inline">{counts.pending} ตำแหน่ง</span>
              </span>
            </div>
            <span className="hidden md:flex w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container items-center justify-center shrink-0">
              <Hourglass className="w-[22px] h-[22px]" />
            </span>
          </article>
        </div>
      </section>

      {/* Filter Chips */}
      <section className="flex flex-wrap items-center gap-2 md:gap-2.5" aria-label="กรองตามสถานะ">
        {filterOptions.map((option) => {
          const isSelected = filter === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setFilter(option.id)}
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
      </section>

      {/* Application Cards */}
      {filteredApps.length === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 md:p-12 flex flex-col items-center text-center gap-3">
          <p className="font-headline text-title-lg text-light-on-surface">
            ไม่มีรายการใบสมัครในหมวดนี้
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            เลือกดูใบสมัครทั้งหมด หรือสำรวจตำแหน่งงานที่กำลังเปิดรับสมัคร
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {filter !== 'all' && (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                แสดงทั้งหมด
              </button>
            )}
            <button
              type="button"
              onClick={onGoToJobs}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              ดูตำแหน่งงานที่เปิดรับ
            </button>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md md:gap-gutter-lg">
          {filteredApps.map((app) => {
            const badge = getStatusBadge(app.status);
            const showExpandedCard = app.status === 'interview' || app.status === 'passed';

            if (!showExpandedCard) {
              return (
                <article
                  key={app.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-6 flex items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1 min-w-0 w-full">
                    <div className="flex items-start md:items-center justify-between md:justify-start gap-2 md:gap-3">
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {app.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-headline text-label-sm whitespace-nowrap shrink-0 ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-md md:text-title-lg text-light-on-surface">
                      {app.jobTitle}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      ส่งใบสมัครเมื่อ {app.submittedDate} •{' '}
                      {app.note ?? 'ฝ่ายบุคคลกำลังตรวจสอบคุณสมบัติและประสบการณ์ของคุณ'}
                    </p>
                  </div>
                </article>
              );
            }

            const isPassed = app.status === 'passed';

            return (
              <article
                key={app.id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-8 flex flex-col gap-4 md:gap-6"
              >
                <header className="flex items-start justify-between gap-3 md:gap-4">
                  <div className="flex flex-col gap-0.5 md:gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 md:gap-3">
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {app.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-headline text-label-sm whitespace-nowrap shrink-0 ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
                      {app.jobTitle}
                    </h2>
                  </div>

                  {/* Desktop Action Button */}
                  {app.status === 'interview' && (
                    <button
                      type="button"
                      disabled={Boolean(app.interviewConfirmed)}
                      onClick={() => onConfirmInterview(app.id)}
                      className={`hidden md:inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full font-headline text-label-lg transition-colors duration-state-change shrink-0 ${
                        app.interviewConfirmed
                          ? 'bg-success-container text-on-success-container cursor-default'
                          : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                      }`}
                    >
                      {app.interviewConfirmed ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                      ) : (
                        <CalendarCheck className="w-5 h-5 shrink-0" />
                      )}
                      <span>
                        {app.interviewConfirmed
                          ? 'ยืนยันเวลานัดเรียบร้อยแล้ว'
                          : 'ยืนยันเข้าร่วมสัมภาษณ์'}
                      </span>
                    </button>
                  )}

                  {isPassed && (
                    <span className="hidden md:inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-success-container text-on-success-container font-headline text-label-lg shrink-0">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>ผ่านการคัดเลือก</span>
                    </span>
                  )}
                </header>

                {/* Desktop 4-Step Horizontal Stepper */}
                <ol className="hidden md:grid grid-cols-4 gap-4 py-2">
                  {/* Step 1 */}
                  <li className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </span>
                      <div className="h-0.5 flex-1 bg-success" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline text-label-lg text-light-on-surface">
                        1. ส่งใบสมัคร
                      </span>
                      <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                        {app.submittedDate}
                      </span>
                    </div>
                  </li>

                  {/* Step 2 */}
                  <li className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </span>
                      <div className="h-0.5 flex-1 bg-success" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline text-label-lg text-light-on-surface">
                        2. คัดกรองเบื้องต้น
                      </span>
                      <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                        {app.screenedDate ?? '26 ธ.ค. 69'}
                      </span>
                    </div>
                  </li>

                  {/* Step 3 */}
                  <li className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          isPassed
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-primary text-light-on-primary'
                        }`}
                      >
                        {isPassed ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <CalendarDays className="w-4 h-4" />
                        )}
                      </span>
                      <div
                        className={`h-0.5 flex-1 ${
                          isPassed ? 'bg-success' : 'bg-light-outline-variant'
                        }`}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`font-headline text-label-lg ${
                          isPassed ? 'text-light-on-surface' : 'text-light-primary'
                        }`}
                      >
                        3. นัดสัมภาษณ์
                      </span>
                      <span
                        className={`font-label text-label-sm tabular-nums ${
                          isPassed ? 'text-light-on-surface-variant' : 'text-light-primary'
                        }`}
                      >
                        {app.interviewDate ?? '30 ธ.ค. 69'}
                      </span>
                    </div>
                  </li>

                  {/* Step 4 */}
                  <li className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          isPassed
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {isPassed ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <span className="font-label text-label-sm">4</span>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`font-headline text-label-lg ${
                          isPassed ? 'text-success' : 'text-light-on-surface-variant'
                        }`}
                      >
                        4. แจ้งผล
                      </span>
                      <span
                        className={`font-label text-label-sm tabular-nums ${
                          isPassed ? 'text-success' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {isPassed ? app.resultDate ?? 'ผ่านคัดเลือก' : 'รอดำเนินการ'}
                      </span>
                    </div>
                  </li>
                </ol>

                {/* Mobile 4-Step Vertical Stepper */}
                <ol className="md:hidden flex flex-col gap-3 py-1">
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <span className="font-body text-body-md text-light-on-surface">
                        ส่งใบสมัครแล้ว
                      </span>
                      <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                        {app.submittedDate}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <span className="font-body text-body-md text-light-on-surface">
                        ผ่านการคัดกรองเบื้องต้น
                      </span>
                      <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                        {app.screenedDate ?? '26 ธ.ค. 69'}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isPassed
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-primary text-light-on-primary'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <CalendarDays className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <span
                        className={`font-headline text-label-lg ${
                          isPassed ? 'text-light-on-surface' : 'text-light-primary'
                        }`}
                      >
                        นัดสัมภาษณ์งาน
                      </span>
                      <span
                        className={`font-label text-label-sm tabular-nums ${
                          isPassed ? 'text-light-on-surface-variant' : 'text-light-primary'
                        }`}
                      >
                        {app.interviewDate ?? '30 ธ.ค. 69'}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isPassed
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <span className="font-label text-label-sm">4</span>
                      )}
                    </span>
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <span
                        className={`font-body text-body-md ${
                          isPassed ? 'text-success font-medium' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {isPassed ? 'ผ่านการคัดเลือก' : 'แจ้งผลการคัดเลือก'}
                      </span>
                      {isPassed && app.resultDate && (
                        <span className="font-label text-label-sm tabular-nums text-success">
                          {app.resultDate}
                        </span>
                      )}
                    </div>
                  </li>
                </ol>

                {/* Interview Detail Strip / Passed Start Date Strip */}
                {isPassed ? (
                  <div className="rounded-md bg-success-container/50 p-3.5 md:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div className="flex items-center gap-3">
                      <CalendarCheck className="w-5 h-5 text-success shrink-0" />
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm text-on-success-container/80">
                          กำหนดเริ่มงาน
                        </span>
                        <span className="font-headline text-label-lg tabular-nums text-on-success-container">
                          {app.startDate ?? '2 ม.ค. 70'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-success shrink-0" />
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm text-on-success-container/80">
                          สาขาประจำการ
                        </span>
                        <span className="font-body text-body-md text-on-success-container">
                          {app.branch ?? 'สาขาอโศก'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-md bg-light-surface-container-low p-3.5 md:p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                    <div className="flex items-center gap-2.5 md:gap-3">
                      <Clock className="w-[18px] h-[18px] md:w-5 md:h-5 text-light-primary shrink-0" />
                      <div className="flex flex-col">
                        <span className="hidden md:inline font-label text-label-sm text-light-on-surface-variant">
                          วันและเวลานัดหมาย
                        </span>
                        <span className="font-headline text-label-lg tabular-nums text-light-on-surface">
                          {app.interviewFullDate ?? 'วันอังคารที่ 30 ธ.ค. 69'} •{' '}
                          {app.interviewTime ?? '10:30 น.'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 md:gap-3">
                      <MapPin className="w-[18px] h-[18px] md:w-5 md:h-5 text-light-on-surface-variant md:text-light-primary shrink-0" />
                      <div className="flex flex-col">
                        <span className="hidden md:inline font-label text-label-sm text-light-on-surface-variant">
                          สถานที่สัมภาษณ์
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant md:text-light-on-surface">
                          {app.interviewLocation ?? 'สาขาอโศก (ชั้น 2 ห้องฝ่ายบุคคล)'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mobile Action Button */}
                {app.status === 'interview' && (
                  <button
                    type="button"
                    disabled={Boolean(app.interviewConfirmed)}
                    onClick={() => onConfirmInterview(app.id)}
                    className={`md:hidden w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-headline text-label-lg transition-colors duration-state-change ${
                      app.interviewConfirmed
                        ? 'bg-success-container text-on-success-container cursor-default'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                    }`}
                  >
                    {app.interviewConfirmed ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <CalendarCheck className="w-5 h-5 shrink-0" />
                    )}
                    <span>
                      {app.interviewConfirmed
                        ? 'ยืนยันเวลานัดเรียบร้อยแล้ว'
                        : 'ยืนยันเข้าร่วมสัมภาษณ์'}
                    </span>
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
