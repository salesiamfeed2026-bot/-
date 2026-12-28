import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Briefcase,
  ChefHat,
  Flame,
  MapPin,
  Scale,
  Search,
  ShieldPlus,
  Store,
  Truck,
} from 'lucide-react';
import { JobCategory, JobPosting } from '../data/recruitment';

const HERO_IMAGE_SRC = '/src/assets/images/hero_team_welcome_1798442850096.jpg';

const CATEGORY_IMAGES: Record<
  Exclude<JobCategory, 'all'>,
  { src: string; alt: string }
> = {
  service: {
    src: '/src/assets/images/role_front_service_1798442848678.jpg',
    alt: 'พนักงานบริการหน้าร้านไก่นำโชคต้อนรับลูกค้าด้วยรอยยิ้ม',
  },
  kitchen: {
    src: '/src/assets/images/role_kitchen_craft_1798442850573.jpg',
    alt: 'ทีมครัวไก่นำโชคกำลังเตรียมไก่ทอดกรอบสีทองในครัวมาตรฐาน',
  },
  management: {
    src: '/src/assets/images/role_branch_lead_1798442850336.jpg',
    alt: 'ผู้ช่วยผู้จัดการสาขาวางแผนงานร่วมกับทีมงานหน้าร้าน',
  },
  delivery: {
    src: '/src/assets/images/role_box_truck_driver_1798443050969.jpg',
    alt: 'พนักงานขับรถตู้ทึบส่งสินค้ายืนยิ้มข้างรถกระบะตู้ทึบสีขาว',
  },
};

function CategoryFallbackIcon({ category }: { category: Exclude<JobCategory, 'all'> }) {
  if (category === 'kitchen') return <ChefHat className="w-10 h-10 text-light-primary/70" />;
  if (category === 'management') return <Briefcase className="w-10 h-10 text-light-primary/70" />;
  if (category === 'delivery') return <Truck className="w-10 h-10 text-light-primary/70" />;
  return <Store className="w-10 h-10 text-light-primary/70" />;
}

function JobRoleMedia({ category, title }: { category: Exclude<JobCategory, 'all'>; title: string }) {
  const [failed, setFailed] = useState(false);
  const media = CATEGORY_IMAGES[category];

  if (failed || !media) {
    return (
      <div className="aspect-[16/10] w-full bg-gradient-to-br from-light-surface-container to-light-surface-variant/60 flex flex-col items-center justify-center gap-2 px-4 text-center">
        <CategoryFallbackIcon category={category} />
        <span className="font-label text-label-sm text-light-on-surface-variant line-clamp-1">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container">
      <img
        src={media.src}
        alt={media.alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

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
  const [heroFailed, setHeroFailed] = useState(false);

  const urgentCount = useMemo(() => jobs.filter((j) => j.urgent).length, [jobs]);

  const filterOptions: {
    id: JobCategory;
    label: string;
    shortLabel: string;
  }[] = [
    {
      id: 'all',
      label: `ทั้งหมด (${jobs.length})`,
      shortLabel: `ทั้งหมด (${jobs.length})`,
    },
    { id: 'service', label: 'หน้าร้าน', shortLabel: 'หน้าร้าน' },
    { id: 'kitchen', label: 'ครัวและปรุงอาหาร', shortLabel: 'ครัว' },
    { id: 'management', label: 'บริหารสาขา', shortLabel: 'บริหารสาขา' },
    { id: 'delivery', label: 'จัดส่งสินค้า', shortLabel: 'จัดส่ง' },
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

  const scrollToListings = () => {
    const el = document.getElementById('open-positions');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin md:px-gutter-lg py-6 md:py-10 flex flex-col gap-10 md:gap-14">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-1 lg:py-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-label text-label-md text-light-primary">
              <span>ศูนย์รับสมัครงานไก่นำโชค</span>
              <span aria-hidden="true" className="text-light-outline">
                ·
              </span>
              <span className="tabular-nums text-light-on-surface-variant">
                เปิดรับ {jobs.length} ตำแหน่ง{urgentCount > 0 ? ` (${urgentCount} รับด่วน)` : ''}
              </span>
            </div>

            <h1 className="font-headline text-[32px] leading-[40px] sm:text-[40px] sm:leading-[48px] lg:text-[46px] lg:leading-[56px] tracking-[-0.02em] font-bold text-light-on-surface text-balance">
              ร่วมเป็นส่วนหนึ่งของ
              <span className="text-light-primary">ทีมไก่นำโชค</span>
              ในสาขาใกล้บ้านคุณ
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl text-pretty">
              สมัครออนไลน์ได้ง่ายในไม่กี่นาที พร้อมสวัสดิการประกันสังคม
              และสวัสดิการอื่นๆ ตามที่กฎหมายกำหนด
            </p>
          </div>

          <div className="flex flex-col gap-4 max-w-xl">
            <label className="relative flex items-center w-full">
              <Search
                aria-hidden="true"
                className="w-5 h-5 absolute left-4 text-light-on-surface-variant pointer-events-none"
              />
              <input
                id="job-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตำแหน่งงาน เช่น พนักงานครัว, อโศก..."
                className="w-full min-h-[52px] pl-12 pr-4 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
              />
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToListings}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg whitespace-nowrap hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
              >
                <span>ดูตำแหน่งที่เปิดรับ</span>
                <ArrowRight className="w-[18px] h-[18px] shrink-0" />
              </button>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-md text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldPlus className="w-4 h-4 text-light-primary shrink-0" />
                  <span>ประกันสังคม</span>
                </span>
                <span aria-hidden="true" className="text-light-outline-variant">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-light-primary shrink-0" />
                  <span>ตามกฎหมายกำหนด</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-light-surface-container min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] border border-light-outline-variant/70">
          {!heroFailed ? (
            <img
              src={HERO_IMAGE_SRC}
              alt="บรรยากาศทีมงานร้านไก่นำโชคต้อนรับลูกค้าอย่างเป็นกันเอง"
              referrerPolicy="no-referrer"
              onError={() => setHeroFailed(true)}
              className="w-full h-full object-cover object-center lg:h-full"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-light-primary to-brand-red flex flex-col items-center justify-center p-8 text-center text-light-on-primary">
              <Store className="w-12 h-12 mb-3 opacity-90" />
              <p className="font-headline text-headline-md">ไก่นำโชค</p>
              <p className="font-body text-body-md opacity-90">ศูนย์รับสมัครงานออนไลน์</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 pb-4 pt-14 text-white">
            <p className="font-headline text-title-md leading-snug">
              บรรยากาศการทำงานที่เป็นกันเอง
            </p>
            <p className="font-body text-body-md text-white/85">
              รับสมัครทั้งงานประจำและพาร์ทไทม์ หลายสาขาในกรุงเทพฯ
            </p>
          </div>
        </div>
      </section>

      {/* Hairline Key Facts Strip (Zero Cards-in-Cards) */}
      <section
        aria-label="ข้อมูลการรับสมัครเบื้องต้น"
        className="border-y border-light-outline-variant/80 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x sm:divide-light-outline-variant/80"
      >
        <div className="sm:pr-6 flex flex-col gap-1">
          <span className="font-mono text-mono-md tabular-nums text-light-primary">01</span>
          <h2 className="font-headline text-title-md text-light-on-surface tabular-nums">
            เปิดรับทั้งหมด {jobs.length} ตำแหน่ง
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            อัปเดตข้อมูลตรงจากฝ่ายบุคคลแบบเรียลไทม์
          </p>
        </div>

        <div className="sm:px-6 flex flex-col gap-1">
          <span className="font-mono text-mono-md tabular-nums text-light-primary">02</span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            ประกันสังคม
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            ขึ้นทะเบียนและคุ้มครองตามสิทธิ์ผู้ประกันตน
          </p>
        </div>

        <div className="sm:pl-6 flex flex-col gap-1">
          <span className="font-mono text-mono-md tabular-nums text-light-primary">03</span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            สวัสดิการอื่นๆ ตามกฎหมายกำหนด
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            สิทธิ์วันหยุดและสวัสดิการครบถ้วนตามกฎหมายแรงงาน
          </p>
        </div>
      </section>

      {/* Open Positions Section */}
      <section id="open-positions" className="scroll-mt-24 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              ตำแหน่งงานที่เปิดรับสมัคร
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              แสดง {filteredJobs.length} จาก {jobs.length} ตำแหน่ง
            </p>
          </div>

          {/* Interactive Category Filter Segmented Bar */}
          <div
            role="group"
            aria-label="หมวดหมู่ตำแหน่งงาน"
            className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container self-start md:self-auto"
          >
            {filterOptions.map((option) => {
              const isSelected = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(option.id)}
                  className={`px-3.5 py-2 rounded-full font-headline text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest/70'
                  }`}
                >
                  <span className="sm:hidden">{option.shortLabel}</span>
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Job Cards Grid */}
        {filteredJobs.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 md:p-12 flex flex-col items-center text-center gap-3">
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
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="group h-full rounded-xl overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant flex flex-col transition-colors duration-150 hover:border-light-primary/60"
              >
                <JobRoleMedia category={job.category} title={job.title} />

                <div className="flex-1 p-5 md:p-6 flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-3">
                    {/* Clean unboxed metadata row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-md">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-label text-light-on-surface-variant">
                        <span>{job.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.employmentType}</span>
                      </div>
                      {job.urgent && (
                        <span className="inline-flex items-center gap-1 font-headline text-label-sm text-light-primary whitespace-nowrap shrink-0">
                          <Flame className="w-3.5 h-3.5 shrink-0" />
                          <span>รับด่วน</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-headline text-headline-md text-light-on-surface leading-snug">
                      {job.title}
                    </h3>

                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                      {job.description}
                    </p>

                    <div className="pt-1 flex flex-col gap-1.5 font-label text-label-md">
                      <div className="flex items-center gap-2 text-light-primary">
                        <Banknote className="w-[18px] h-[18px] shrink-0" />
                        <span className="font-headline text-title-md tabular-nums">
                          {job.salaryRange}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-light-on-surface-variant">
                        <MapPin className="w-[16px] h-[16px] shrink-0" />
                        <span>{job.branches}</span>
                      </div>
                    </div>
                  </div>

                  <footer>
                    <button
                      type="button"
                      onClick={() => onApplyJob(job)}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg transition-colors duration-150 hover:bg-light-primary-container cursor-pointer"
                    >
                      <span>สมัครตำแหน่งนี้</span>
                      <ArrowRight className="w-[18px] h-[18px] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </footer>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Simple 3-Step Process Strip */}
      <section
        aria-label="ขั้นตอนการสมัครงาน"
        className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/70 p-6 md:p-8 flex flex-col gap-6"
      >
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            ขั้นตอนการสมัครงานง่ายๆ ใน 3 ขั้น
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            ไม่ต้องสมัครสมาชิก กรอกเพียงชื่อและเบอร์โทร แล้วรอฝ่ายบุคคลติดต่อกลับ
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <li className="flex flex-col gap-1.5">
            <span className="font-headline text-headline-lg tabular-nums text-light-primary">
              01
            </span>
            <h3 className="font-headline text-title-md text-light-on-surface">
              เลือกตำแหน่ง กรอกชื่อและเบอร์โทร
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ใช้เวลาไม่ถึง 1 นาที ส่งใบสมัครได้ทันทีโดยไม่ต้องสร้างบัญชี
            </p>
          </li>

          <li className="flex flex-col gap-1.5">
            <span className="font-headline text-headline-lg tabular-nums text-light-primary">
              02
            </span>
            <h3 className="font-headline text-title-md text-light-on-surface">
              ฝ่ายบุคคลตรวจสอบข้อมูล
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ทีม HR รับข้อมูลของคุณเข้าระบบคัดกรองและพิจารณาตามตำแหน่งที่สมัคร
            </p>
          </li>

          <li className="flex flex-col gap-1.5">
            <span className="font-headline text-headline-lg tabular-nums text-light-primary">
              03
            </span>
            <h3 className="font-headline text-title-md text-light-on-surface">
              โทรนัดสัมภาษณ์และแจ้งผล
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              ทีมงานจะโทรติดต่อกลับตามเบอร์ที่ให้ไว้เพื่อยืนยันวันสัมภาษณ์และเริ่มงาน
            </p>
          </li>
        </ol>
      </section>
    </main>
  );
}
