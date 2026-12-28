import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  Scale,
  Search,
  ShieldPlus,
} from 'lucide-react';
import { JobCategory, JobPosting } from '../data/recruitment';

interface JobOpeningsScreenProps {
  jobs: JobPosting[];
  onApplyJob: (job: JobPosting) => void;
  isHrStaff?: boolean;
  onGoToHr?: () => void;
}

export function JobOpeningsScreen({
  jobs,
  onApplyJob,
  isHrStaff = false,
  onGoToHr,
}: JobOpeningsScreenProps) {
  const [activeCategory, setActiveCategory] = useState<JobCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const urgentCount = useMemo(() => jobs.filter((j) => j.urgent).length, [jobs]);

  const filterOptions: {
    id: JobCategory;
    desktopLabel: string;
    mobileLabel: string;
  }[] = [
    {
      id: 'all',
      desktopLabel: `ทั้งหมด (${jobs.length})`,
      mobileLabel: `ทั้งหมด (${jobs.length})`,
    },
    { id: 'service', desktopLabel: 'หน้าร้าน', mobileLabel: 'หน้าร้าน' },
    { id: 'kitchen', desktopLabel: 'ครัวและปรุงอาหาร', mobileLabel: 'ครัว' },
    { id: 'management', desktopLabel: 'บริหารสาขา', mobileLabel: 'บริหารสาขา' },
    { id: 'delivery', desktopLabel: 'จัดส่งสินค้า', mobileLabel: 'จัดส่ง' },
  ];

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchCategory = activeCategory === 'all' || job.category === activeCategory;
      const matchText =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.branches.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        job.employmentType.toLowerCase().includes(q) ||
        job.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchText;
    });
  }, [jobs, activeCategory, searchQuery]);

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-page-margin md:px-gutter-lg py-gutter-lg md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Hero Banner Section */}
      <section className="md:rounded-xl md:bg-light-surface-container-lowest md:border md:border-light-outline-variant md:p-8 flex flex-col gap-gutter-md md:gap-6">
        <div className="flex flex-col gap-1.5 md:gap-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 self-start px-3 md:px-3.5 py-1 md:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm md:text-label-md">
            <BadgeCheck className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
            <span className="md:hidden">
              เปิดรับ {jobs.length} ตำแหน่ง{urgentCount > 0 ? 'ด่วน' : ''}
            </span>
            <span className="hidden md:inline">
              เปิดรับสมัคร {jobs.length} ตำแหน่ง{urgentCount > 0 ? 'ด่วน' : ''}
            </span>
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            <span className="md:hidden">ร่วมเติบโตไปกับทีมไก่นำโชค</span>
            <span className="hidden md:inline">ร่วมเติบโตไปกับครอบครัวไก่นำโชค</span>
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
            <span className="md:hidden">
              เลือกตำแหน่งที่เหมาะกับคุณ พร้อมสวัสดิการประกันสังคม และอื่นๆ ตามที่กฎหมายกำหนด
            </span>
            <span className="hidden md:inline">
              เลือกตำแหน่งงานที่ใช่สำหรับคุณ พร้อมสวัสดิการประกันสังคม และสวัสดิการอื่นๆ ตามที่กฎหมายกำหนด
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="relative flex items-center w-full md:max-w-md">
            <Search
              aria-hidden="true"
              className="w-5 h-5 absolute left-3.5 md:left-4 text-light-on-surface-variant pointer-events-none"
            />
            <input
              id="job-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาตำแหน่งงาน หรือสาขา..."
              className="w-full min-h-[48px] pl-11 md:pl-12 pr-4 py-2.5 rounded-full bg-light-surface-container-lowest md:bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <div className="hidden md:flex flex-wrap items-center gap-5 text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md">
              <ShieldPlus className="w-[18px] h-[18px] text-light-primary shrink-0" />
              <span>ประกันสังคม</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md">
              <Scale className="w-[18px] h-[18px] text-light-primary shrink-0" />
              <span>สวัสดิการอื่นๆ ตามกฎหมายกำหนด</span>
            </span>
          </div>
        </div>
      </section>

      {/* Filter Chips */}
      <section className="flex flex-wrap items-center gap-2 md:gap-2.5" aria-label="หมวดหมู่ตำแหน่งงาน">
        {filterOptions.map((option) => {
          const isSelected = activeCategory === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveCategory(option.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 md:px-4 py-2 rounded-full border font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                isSelected
                  ? 'bg-light-surface-variant border-light-primary text-light-primary'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
              }`}
            >
              {isSelected && <Check className="w-4 h-4 shrink-0" />}
              <span className="md:hidden">{option.mobileLabel}</span>
              <span className="hidden md:inline">{option.desktopLabel}</span>
            </button>
          );
        })}
      </section>

      {/* 2-Column Job Cards Grid */}
      {filteredJobs.length === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 md:p-12 flex flex-col items-center text-center gap-3">
          <p className="font-headline text-title-lg text-light-on-surface">
            {jobs.length === 0
              ? 'ยังไม่มีตำแหน่งงานที่เปิดรับในขณะนี้'
              : 'ไม่พบตำแหน่งงานที่ตรงกับคำค้นหา'}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {jobs.length === 0
              ? 'ฝ่ายบุคคลสามารถเพิ่มตำแหน่งงานได้จากหน้าจัดการตำแหน่งงานใน HR Portal'
              : 'ลองค้นหาด้วยคำอื่น หรือแสดงตำแหน่งงานทั้งหมดที่เปิดรับสมัคร'}
          </p>
          {jobs.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-1 inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              แสดงทั้งหมด
            </button>
          ) : (
            isHrStaff &&
            onGoToHr && (
              <button
                type="button"
                onClick={onGoToHr}
                className="mt-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>ไปหน้าจัดการตำแหน่งงาน (HR)</span>
                <ArrowRight className="w-[18px] h-[18px] shrink-0" />
              </button>
            )
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-6 items-stretch">
          {filteredJobs.map((job) => (
            <article
              key={job.id}
              className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-6 flex flex-col justify-between gap-3.5 md:gap-4"
            >
              <div className="flex flex-col gap-3">
                <header className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {job.title}
                    </h2>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {job.employmentType} • {job.branches}
                    </span>
                  </div>
                  {job.urgent && (
                    <span className="px-2.5 md:px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm whitespace-nowrap shrink-0">
                      รับด่วน
                    </span>
                  )}
                </header>

                <div className="flex items-center gap-2 text-light-primary">
                  <Banknote className="w-[18px] h-[18px] shrink-0" />
                  <span className="font-headline text-label-lg tabular-nums">
                    {job.salaryRange}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant">
                  {job.description}
                </p>
              </div>

              <footer>
                <button
                  type="button"
                  onClick={() => onApplyJob(job)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 md:px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
                >
                  <span>สมัครตำแหน่งนี้</span>
                  <ArrowRight className="w-[18px] h-[18px] shrink-0" />
                </button>
              </footer>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
