import { FormEvent, useState } from 'react';
import {
  Banknote,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  JobCategory,
  JobPosting,
} from '../data/recruitment';

interface HrJobsManagerProps {
  jobs: JobPosting[];
  onAddJob: (job: Omit<JobPosting, 'id'>) => Promise<void>;
  onUpdateJob: (job: JobPosting) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  onSeedInitialJobs?: () => Promise<void>;
  onFeedback: (message: string) => void;
}

type EditableCategory = Exclude<JobCategory, 'all'>;

interface JobFormState {
  title: string;
  category: EditableCategory;
  employmentType: string;
  branches: string;
  salaryRange: string;
  salaryShort: string;
  defaultExpectedSalary: string;
  description: string;
  urgent: boolean;
}

const EMPTY_FORM: JobFormState = {
  title: '',
  category: 'service',
  employmentType: 'งานประจำ',
  branches: 'สาขาอโศก / ลาดพร้าว',
  salaryRange: '15,000 - 18,000 บาท/เดือน',
  salaryShort: '',
  defaultExpectedSalary: '15,000',
  description: '',
  urgent: false,
};

function deriveShortSalary(range: string): string {
  const cleaned = range.trim();
  if (!cleaned) return '';
  return cleaned.replace(/บาท\/เดือน/g, 'บ./ด.').replace(/\s+/g, ' ');
}

export function HrJobsManager({
  jobs,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  onSeedInitialJobs,
  onFeedback,
}: HrJobsManagerProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [form, setForm] = useState<JobFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingJob, setDeletingJob] = useState<JobPosting | null>(null);

  const openAddModal = () => {
    setEditingJob(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (job: JobPosting) => {
    setEditingJob(job);
    setForm({
      title: job.title,
      category: job.category,
      employmentType: job.employmentType,
      branches: job.branches,
      salaryRange: job.salaryRange,
      salaryShort: job.salaryShort,
      defaultExpectedSalary: job.defaultExpectedSalary,
      description: job.description,
      urgent: Boolean(job.urgent),
    });
    setFormError('');
    setEditorOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('กรุณากรอกชื่อตำแหน่งงาน');
      return;
    }
    if (!form.branches.trim()) {
      setFormError('กรุณากรอกสาขาที่เปิดรับ');
      return;
    }
    if (!form.salaryRange.trim()) {
      setFormError('กรุณากรอกช่วงเงินเดือน');
      return;
    }
    if (!form.description.trim()) {
      setFormError('กรุณากรอกรายละเอียดงาน');
      return;
    }

    const meta = CATEGORY_META[form.category];
    const payload: Omit<JobPosting, 'id'> = {
      title: form.title.trim(),
      category: form.category,
      categoryLabel: meta.label,
      categoryShortLabel: meta.shortLabel,
      employmentType: form.employmentType.trim() || 'งานประจำ',
      branches: form.branches.trim(),
      salaryRange: form.salaryRange.trim(),
      salaryShort: form.salaryShort.trim() || deriveShortSalary(form.salaryRange),
      defaultExpectedSalary: form.defaultExpectedSalary.trim() || '15,000',
      description: form.description.trim(),
      urgent: form.urgent,
    };

    setSaving(true);
    setFormError('');
    try {
      if (editingJob) {
        await onUpdateJob({ id: editingJob.id, ...payload });
        onFeedback(`บันทึกการแก้ไขตำแหน่ง "${payload.title}" เรียบร้อยแล้ว`);
      } else {
        await onAddJob(payload);
        onFeedback(`เพิ่มตำแหน่งงาน "${payload.title}" เรียบร้อยแล้ว`);
      }
      setEditorOpen(false);
      setEditingJob(null);
    } catch {
      setFormError('ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบสิทธิ์หรือลองใหม่อีกครั้ง');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingJob) return;
    const title = deletingJob.title;
    setSaving(true);
    try {
      await onDeleteJob(deletingJob.id);
      setDeletingJob(null);
      onFeedback(`ลบตำแหน่งงาน "${title}" เรียบร้อยแล้ว`);
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (!onSeedInitialJobs) return;
    setSaving(true);
    try {
      await onSeedInitialJobs();
      onFeedback('นำเข้าตำแหน่งงานเริ่มต้น 4 ตำแหน่งเรียบร้อยแล้ว');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
            ตำแหน่งงานที่เปิดรับ ({jobs.length})
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            เพิ่ม แก้ไข หรือลบตำแหน่งงานได้ทันที ข้อมูลจะซิงก์ไปยังหน้าตำแหน่งงานและแบบฟอร์มรับสมัครโดยอัตโนมัติ
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-[18px] h-[18px] shrink-0" />
          <span>เพิ่มตำแหน่งงาน</span>
        </button>
      </div>

      {/* Job List */}
      {jobs.length === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 md:p-12 flex flex-col items-center text-center gap-3">
          <p className="font-headline text-title-lg text-light-on-surface">
            ยังไม่มีตำแหน่งงานในระบบ
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            กดปุ่มเพิ่มตำแหน่งงานด้านล่างเพื่อเปิดรับสมัครพนักงานใหม่
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onSeedInitialJobs && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-md hover:brightness-95 cursor-pointer disabled:opacity-60"
              >
                <span>{saving ? 'กำลังนำเข้า...' : 'นำเข้าตำแหน่งงานเริ่มต้น (4 ตำแหน่ง)'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              <Plus className="w-[18px] h-[18px]" />
              <span>เพิ่มตำแหน่งงานแรก</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6"
            >
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {job.categoryLabel}
                  </span>
                  <span aria-hidden="true" className="text-light-outline-variant">
                    •
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {job.employmentType} • {job.branches}
                  </span>
                  {job.urgent && (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm whitespace-nowrap shrink-0">
                      รับด่วน
                    </span>
                  )}
                </div>

                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {job.title}
                </h3>

                <div className="flex items-center gap-1.5 text-light-primary">
                  <Banknote className="w-4 h-4 shrink-0" />
                  <span className="font-headline text-label-md tabular-nums">
                    {job.salaryRange}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant">
                  {job.description}
                </p>
              </div>

              <div className="grid grid-cols-2 md:flex md:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(job)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 md:px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4 shrink-0" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingJob(job)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 md:px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-error font-headline text-label-md hover:bg-light-error-container/60 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>ลบ</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Add / Edit Job Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-editor-title"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 md:p-7 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
          >
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2
                  id="job-editor-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  {editingJob ? 'แก้ไขรายละเอียดตำแหน่งงาน' : 'เพิ่มตำแหน่งงานใหม่'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  สวัสดิการมาตรฐานของบริษัท: ประกันสังคม และสวัสดิการอื่นๆ ตามกฎหมายกำหนด
                </p>
              </div>
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                onClick={() => setEditorOpen(false)}
                className="p-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {formError && (
              <div
                role="alert"
                className="rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-4 py-2.5 font-body text-body-md"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  ชื่อตำแหน่งงาน <span className="text-light-primary">*</span>
                </span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="เช่น พนักงานแคชเชียร์ (สาขากรุงเทพฯ)"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  หมวดหมู่
                </span>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value as EditableCategory }))
                  }
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                >
                  {(Object.keys(CATEGORY_META) as EditableCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  ประเภทงาน
                </span>
                <input
                  type="text"
                  value={form.employmentType}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, employmentType: e.target.value }))
                  }
                  placeholder="เช่น งานประจำ / พาร์ทไทม์"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  สาขาที่เปิดรับ <span className="text-light-primary">*</span>
                </span>
                <input
                  type="text"
                  value={form.branches}
                  onChange={(e) => setForm((f) => ({ ...f, branches: e.target.value }))}
                  placeholder="เช่น สาขาอโศก / ลาดพร้าว"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  ช่วงเงินเดือน <span className="text-light-primary">*</span>
                </span>
                <input
                  type="text"
                  value={form.salaryRange}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, salaryRange: e.target.value }))
                  }
                  placeholder="เช่น 15,000 - 18,000 บาท/เดือน"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  เงินเดือนคาดหวังเริ่มต้น (บาท)
                </span>
                <input
                  type="text"
                  value={form.defaultExpectedSalary}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, defaultExpectedSalary: e.target.value }))
                  }
                  placeholder="เช่น 16,500"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="font-headline text-label-lg text-light-on-surface">
                  รายละเอียดงาน <span className="text-light-primary">*</span>
                </span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="อธิบายหน้าที่ความรับผิดชอบและคุณสมบัติเบื้องต้น"
                  className="w-full p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.urgent}
                  onChange={(e) => setForm((f) => ({ ...f, urgent: e.target.checked }))}
                  className="w-5 h-5 rounded-sm border-light-outline accent-[#A1000C]"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  แสดงป้าย "รับด่วน" บนการ์ดตำแหน่งงาน
                </span>
              </label>
            </div>

            <footer className="flex items-center justify-end gap-2.5 pt-2 border-t border-light-outline-variant/60">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                {saving
                  ? 'กำลังบันทึก...'
                  : editingJob
                    ? 'บันทึกการแก้ไข'
                    : 'เพิ่มตำแหน่งงาน'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingJob && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-job-title"
          onClick={() => setDeletingJob(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h2
                id="delete-job-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                ยืนยันการลบตำแหน่งงาน
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                ต้องการลบตำแหน่ง <span className="text-light-on-surface font-medium">"{deletingJob.title}"</span> ออกจากรายการที่เปิดรับสมัครใช่หรือไม่?
              </p>
            </div>
            <footer className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingJob(null)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-headline text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="min-h-[44px] px-6 py-2 rounded-full bg-light-error text-light-on-error font-headline text-label-md hover:brightness-95 cursor-pointer"
              >
                ลบตำแหน่งงาน
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
