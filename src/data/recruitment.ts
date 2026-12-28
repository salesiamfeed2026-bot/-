export type Screen = 'jobs' | 'apply' | 'status' | 'hr';

export type JobCategory = 'all' | 'service' | 'kitchen' | 'management' | 'delivery';

export type ApplicationStatus = 'pending' | 'interview' | 'passed';

export interface JobPosting {
  id: string;
  title: string;
  category: Exclude<JobCategory, 'all'>;
  categoryLabel: string;
  categoryShortLabel: string;
  employmentType: string;
  branches: string;
  salaryRange: string;
  salaryShort: string;
  description: string;
  urgent?: boolean;
  defaultExpectedSalary: string;
}

export interface ApplicantRecord {
  id: string;
  applicantUid?: string;
  jobId?: string;
  jobTitle: string;
  fullName: string;
  nickname: string;
  age?: number;
  phone: string;
  email: string;
  availability: string;
  expectedSalary: string;
  experienceSummary: string;
  experienceYearsLabel?: string;
  resumeFileName: string;
  resumeFileSize?: string;
  status: ApplicationStatus;
  submittedDate: string;
  screenedDate?: string;
  interviewDate?: string;
  interviewFullDate?: string;
  interviewTime?: string;
  interviewLocation?: string;
  interviewConfirmed?: boolean;
  resultDate?: string;
  startDate?: string;
  branch?: string;
  note?: string;
  isCurrentApplicant: boolean;
  createdAtMs?: number;
}

export interface HrStaffMember {
  email: string;
  displayName: string;
  addedBy: string;
  createdAtLabel?: string;
}

export function normalizeEmailKey(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  const normalized = normalizeEmailKey(email);
  return (
    normalized.length >= 5 &&
    normalized.length <= 160 &&
    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)
  );
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDbkAR-IDVpgiGF_Lb0obdTZCt0_GwYPhfraX1QJ0uEqwVPPFY0SBG_TLl4zB9n9H15el8sT4LzqBrrqBzX3EqagXkpzvZWPXJ4BNS9sX3aSxo6WjRUXNFaUc-Kfti6SFJ_D20cFn21BxDGJTyVNVeOfQ-W_al3tpxwY3NtH6f_p6EIzWV2Lfd9_dF3oR9OY3Czqb0I1afASe9kIlI6QgNmLvmi7iZ9tLXrclAnXI9vtInTIqnaf_aSlQ';

export const CATEGORY_META: Record<
  Exclude<JobCategory, 'all'>,
  { label: string; shortLabel: string }
> = {
  service: { label: 'หน้าร้าน', shortLabel: 'หน้าร้าน' },
  kitchen: { label: 'ครัวและปรุงอาหาร', shortLabel: 'ครัว' },
  management: { label: 'บริหารสาขา', shortLabel: 'บริหารสาขา' },
  delivery: { label: 'จัดส่งสินค้า', shortLabel: 'จัดส่ง' },
};

export const INITIAL_JOBS: JobPosting[] = [
  {
    id: 'front-service',
    title: 'พนักงานบริการหน้าร้าน (สาขากรุงเทพฯ)',
    category: 'service',
    categoryLabel: 'หน้าร้าน',
    categoryShortLabel: 'หน้าร้าน',
    employmentType: 'งานประจำ',
    branches: 'สาขาอโศก / ลาดพร้าว',
    salaryRange: '15,000 - 18,000 บาท/เดือน',
    salaryShort: '15,000 - 18,000 บ./ด.',
    description:
      'ต้อนรับลูกค้า รับออเดอร์ และดูแลความเรียบร้อยหน้าร้าน ไม่จำเป็นต้องมีประสบการณ์',
    urgent: true,
    defaultExpectedSalary: '17,500',
  },
  {
    id: 'kitchen-staff',
    title: 'พนักงานครัวและปรุงอาหาร',
    category: 'kitchen',
    categoryLabel: 'ครัวและปรุงอาหาร',
    categoryShortLabel: 'ครัว',
    employmentType: 'งานประจำ',
    branches: 'ทุกสาขาในกรุงเทพฯ',
    salaryRange: '16,000 - 19,500 บาท/เดือน',
    salaryShort: '16,000 - 19,500 บ./ด.',
    description:
      'เตรียมวัตถุดิบ ทอดและปรุงอาหารตามสูตรมาตรฐานไก่นำโชค มีหัวหน้าครัวสอนงานให้',
    defaultExpectedSalary: '17,500',
  },
  {
    id: 'assistant-manager',
    title: 'ผู้ช่วยผู้จัดการสาขา',
    category: 'management',
    categoryLabel: 'บริหารสาขา',
    categoryShortLabel: 'บริหารสาขา',
    employmentType: 'งานประจำ',
    branches: 'สาขาอโศก / พระราม 9',
    salaryRange: '22,000 - 28,000 บาท/เดือน',
    salaryShort: '22,000 - 28,000 บ./ด.',
    description:
      'ดูแลตารางงานทีมหน้าร้าน ควบคุมคุณภาพบริการ และบริหารยอดขายประจำสาขา',
    defaultExpectedSalary: '24,000',
  },
  {
    id: 'delivery-rider',
    title: 'พนักงานขับรถส่งสินค้า (รถตู้ทึบ)',
    category: 'delivery',
    categoryLabel: 'จัดส่งสินค้า',
    categoryShortLabel: 'จัดส่ง',
    employmentType: 'งานประจำ / พาร์ทไทม์',
    branches: 'สาขากรุงเทพฯ',
    salaryRange: '16,500 - 22,000 บาท/เดือน',
    salaryShort: '16,500 - 22,000 บ./ด.',
    description:
      'ขับรถตู้ทึบจัดส่งสินค้าและวัตถุดิบตามสาขาและจุดหมายที่กำหนด ต้องมีใบขับขี่รถยนต์ส่วนบุคคล',
    defaultExpectedSalary: '18,500',
  },
];

export const INTERVIEW_LOCATIONS = [
  'สาขาอโศก (ชั้น 2 ห้องฝ่ายบุคคล)',
  'สาขาลาดพร้าว (ห้องประชุมผู้จัดการ)',
  'สาขาพระราม 9 (ชั้น 1 โซนสัมภาษณ์)',
  'สัมภาษณ์ออนไลน์ (Google Meet)',
];

export const AVAILABILITY_OPTIONS = [
  'เริ่มงานได้ทันที',
  'แจ้งล่วงหน้า 15 วัน',
  'แจ้งล่วงหน้า 30 วัน',
];

export const INITIAL_APPLICANTS: ApplicantRecord[] = [
  {
    id: 'KNC-2026-0485',
    jobTitle: 'พนักงานครัวและปรุงอาหาร',
    fullName: 'นภาวรรณ ศรีสุข',
    nickname: 'น้ำ',
    age: 28,
    phone: '086-321-4455',
    email: 'naphawan.s@email.com',
    availability: 'เริ่มงานได้ทันที',
    expectedSalary: '17,500',
    experienceYearsLabel: 'ประสบการณ์ 3 ปี',
    experienceSummary:
      'เคยทำงานครัวร้านอาหารไทยและร้านไก่ทอด 3 ปี ถนัดงานเตรียมวัตถุดิบ ทอดควบคุมอุณหภูมิ และรักษาความสะอาดตามมาตรฐาน GMP',
    resumeFileName: 'Resume_Naphawan_2026.pdf',
    resumeFileSize: '1.2 MB',
    status: 'pending',
    submittedDate: '25 ธ.ค. 69',
    isCurrentApplicant: false,
  },
  {
    id: 'KNC-2026-0482',
    jobTitle: 'พนักงานบริการหน้าร้าน (สาขากรุงเทพฯ)',
    fullName: 'กิตติพงศ์ วัฒนา',
    nickname: 'กิต',
    age: 26,
    phone: '089-456-7890',
    email: 'kittipong.w@email.com',
    availability: 'เริ่มงานได้ทันที',
    expectedSalary: '17,500',
    experienceYearsLabel: 'ประสบการณ์ 2 ปี',
    experienceSummary:
      'เคยทำงานบริการหน้าร้านอาหาร 2 ปี ดูแลแคชเชียร์และต้อนรับลูกค้า',
    resumeFileName: 'Resume_Kittipong_2026.pdf',
    resumeFileSize: '842 KB',
    status: 'interview',
    submittedDate: '24 ธ.ค. 69',
    screenedDate: '26 ธ.ค. 69',
    interviewDate: '30 ธ.ค. 69',
    interviewFullDate: 'วันอังคารที่ 30 ธ.ค. 69',
    interviewTime: '10:30 น.',
    interviewLocation: 'สาขาอโศก (ชั้น 2 ห้องฝ่ายบุคคล)',
    interviewConfirmed: false,
    isCurrentApplicant: true,
  },
  {
    id: 'KNC-2026-0481',
    jobTitle: 'ผู้ช่วยผู้จัดการสาขา',
    fullName: 'ธนากร รุ่งเรือง',
    nickname: 'ต้น',
    age: 31,
    phone: '081-778-9012',
    email: 'thanakorn.r@email.com',
    availability: 'แจ้งล่วงหน้า 15 วัน',
    expectedSalary: '24,000',
    experienceYearsLabel: 'ประสบการณ์ 4 ปี',
    experienceSummary:
      'ดูแลทีมหน้าร้านและสต๊อกวัตถุดิบในร้านอาหารจานด่วน 4 ปี จัดตารางกะพนักงานและสรุปยอดขายประจำวันได้คล่อง',
    resumeFileName: 'Resume_Thanakorn_2026.pdf',
    resumeFileSize: '1.6 MB',
    status: 'pending',
    submittedDate: '23 ธ.ค. 69',
    isCurrentApplicant: false,
  },
  {
    id: 'KNC-2026-0476',
    jobTitle: 'พนักงานขับรถส่งสินค้า (รถตู้ทึบ)',
    fullName: 'ปิยะดา มั่นคง',
    nickname: 'ปิ๊ก',
    age: 27,
    phone: '092-554-1122',
    email: 'piyada.m@email.com',
    availability: 'เริ่มงานได้ทันที',
    expectedSalary: '18,500',
    experienceYearsLabel: 'ประสบการณ์ 2 ปี',
    experienceSummary:
      'ชำนาญเส้นทางโซนลาดพร้าว-พระราม 9-อโศก มีใบขับขี่รถยนต์ส่วนบุคคล ขับรถตู้ทึบส่งสินค้าได้คล่อง ตรงต่อเวลา',
    resumeFileName: 'Resume_Piyada_2026.pdf',
    resumeFileSize: '690 KB',
    status: 'passed',
    submittedDate: '18 ธ.ค. 69',
    screenedDate: '20 ธ.ค. 69',
    interviewDate: '22 ธ.ค. 69',
    resultDate: '24 ธ.ค. 69',
    startDate: '2 ม.ค. 70',
    branch: 'สาขาลาดพร้าว',
    isCurrentApplicant: false,
  },
  {
    id: 'KNC-2026-0419',
    jobTitle: 'ผู้ช่วยผู้จัดการสาขา',
    fullName: 'กิตติพงศ์ วัฒนา',
    nickname: 'กิต',
    age: 26,
    phone: '089-456-7890',
    email: 'kittipong.w@email.com',
    availability: 'แจ้งล่วงหน้า 15 วัน',
    expectedSalary: '23,000',
    experienceYearsLabel: 'ประสบการณ์ 2 ปี',
    experienceSummary:
      'เคยทำงานบริการหน้าร้านอาหาร 2 ปี ดูแลแคชเชียร์ ต้อนรับลูกค้า และช่วยผู้จัดการตรวจนับสินค้าประจำสัปดาห์',
    resumeFileName: 'Resume_Kittipong_2026.pdf',
    resumeFileSize: '842 KB',
    status: 'pending',
    submittedDate: '20 ธ.ค. 69',
    note: 'ฝ่ายบุคคลกำลังตรวจสอบคุณสมบัติและประสบการณ์ของคุณ',
    isCurrentApplicant: true,
  },
];

export const STORAGE_KEY = 'kai-namchok-recruitment-applicants-v1';
export const JOBS_STORAGE_KEY = 'kai-namchok-recruitment-jobs-v1';

export function generateJobId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 18);
  return `job-${slug || 'pos'}-${Date.now().toString(36)}`;
}

export function formatThaiShortDate(date: Date): string {
  const thaiMonths = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const buddhistYearShort = (date.getFullYear() + 543) % 100;
  return `${day} ${month} ${buddhistYearShort}`;
}

export function formatThaiFullDate(dateString: string): {
  shortDate: string;
  fullDate: string;
} {
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { shortDate: '30 ธ.ค. 69', fullDate: 'วันอังคารที่ 30 ธ.ค. 69' };
  }
  const thaiWeekdays = [
    'อาทิตย์',
    'จันทร์',
    'อังคาร',
    'พุธ',
    'พฤหัสบดี',
    'ศุกร์',
    'เสาร์',
  ];
  const shortDate = formatThaiShortDate(parsed);
  const fullDate = `วัน${thaiWeekdays[parsed.getDay()]}ที่ ${shortDate}`;
  return { shortDate, fullDate };
}

export function getNextApplicationId(records: ApplicantRecord[]): string {
  let maxNum = 485;
  for (const r of records) {
    const match = r.id.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `KNC-2026-${String(maxNum + 1).padStart(4, '0')}`;
}
