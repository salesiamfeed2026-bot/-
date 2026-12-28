/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Header } from './components/Header';
import { AuthGateCard } from './components/AuthGateCard';
import {
  ApplicantRecord,
  HrStaffMember,
  INITIAL_JOBS,
  JobPosting,
  Screen,
  clampString,
  formatThaiShortDate,
  generateJobId,
  normalizeEmailKey,
} from './data/recruitment';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from './lib/firebase';
import { JobOpeningsScreen } from './screens/JobOpeningsScreen';
import { JobApplicationScreen } from './screens/JobApplicationScreen';
import { ApplicationStatusScreen } from './screens/ApplicationStatusScreen';
import { HrDashboardScreen } from './screens/HrDashboardScreen';

function mapJobDoc(id: string, data: Record<string, unknown>): JobPosting {
  return {
    id,
    title: String(data.title ?? ''),
    category: (data.category as JobPosting['category']) ?? 'service',
    categoryLabel: String(data.categoryLabel ?? ''),
    categoryShortLabel: String(data.categoryShortLabel ?? ''),
    employmentType: String(data.employmentType ?? 'งานประจำ'),
    branches: String(data.branches ?? ''),
    salaryRange: String(data.salaryRange ?? ''),
    salaryShort: String(data.salaryShort ?? ''),
    defaultExpectedSalary: String(data.defaultExpectedSalary ?? '15,000'),
    description: String(data.description ?? ''),
    urgent: Boolean(data.urgent),
  };
}

function mapApplicationDoc(
  id: string,
  data: Record<string, unknown>,
  currentUid?: string
): ApplicantRecord {
  const applicantUid = String(data.applicantUid ?? '');
  return {
    id,
    applicantUid,
    jobId: String(data.jobId ?? ''),
    jobTitle: String(data.jobTitle ?? ''),
    fullName: String(data.fullName ?? ''),
    nickname: String(data.nickname ?? ''),
    age: typeof data.age === 'number' ? data.age : undefined,
    phone: String(data.phone ?? ''),
    email: String(data.email ?? ''),
    availability: String(data.availability ?? ''),
    expectedSalary: String(data.expectedSalary ?? ''),
    experienceSummary: String(data.experienceSummary ?? ''),
    experienceYearsLabel:
      typeof data.experienceYearsLabel === 'string'
        ? data.experienceYearsLabel
        : undefined,
    resumeFileName: String(data.resumeFileName ?? ''),
    resumeFileSize: String(data.resumeFileSize ?? ''),
    status: (data.status as ApplicantRecord['status']) ?? 'pending',
    submittedDate: String(data.submittedDate ?? ''),
    screenedDate:
      typeof data.screenedDate === 'string' ? data.screenedDate : undefined,
    interviewDate:
      typeof data.interviewDate === 'string' ? data.interviewDate : undefined,
    interviewFullDate:
      typeof data.interviewFullDate === 'string'
        ? data.interviewFullDate
        : undefined,
    interviewTime:
      typeof data.interviewTime === 'string' ? data.interviewTime : undefined,
    interviewLocation:
      typeof data.interviewLocation === 'string'
        ? data.interviewLocation
        : undefined,
    interviewConfirmed: Boolean(data.interviewConfirmed),
    resultDate:
      typeof data.resultDate === 'string' ? data.resultDate : undefined,
    startDate: typeof data.startDate === 'string' ? data.startDate : undefined,
    branch: typeof data.branch === 'string' ? data.branch : undefined,
    note: typeof data.note === 'string' ? data.note : undefined,
    isCurrentApplicant: Boolean(currentUid && applicantUid === currentUid),
    createdAtMs:
      data.createdAt &&
      typeof (data.createdAt as { toMillis?: unknown }).toMillis === 'function'
        ? (data.createdAt as { toMillis: () => number }).toMillis()
        : 0,
  };
}

function mapAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return `โดเมน ${currentHost || 'นี้'} ยังไม่ได้รับอนุญาตใน Firebase Auth กรุณาเพิ่มโดเมนนี้ใน Firebase Console → Authentication → Settings → Authorized domains`;
    case 'auth/popup-blocked':
      return 'เบราว์เซอร์บล็อกหน้าต่างป๊อปอัปของ Google กรุณาอนุญาตป๊อปอัปสำหรับเว็บนี้ หรือเปิดลิงก์แอปในแท็บเบราว์เซอร์ใหม่แล้วลองอีกครั้ง';
    case 'auth/popup-closed-by-user':
      return `หน้าต่างเข้าสู่ระบบ Google ถูกปิดก่อนเสร็จสิ้น หากหน้าต่างเด้งปิดเองทันที กรุณาลองเปิดแอปในแท็บใหม่ อนุญาตป๊อปอัป หรือตรวจสอบ Authorized domains (${currentHost})`;
    case 'auth/cancelled-popup-request':
      return 'คำขอเข้าสู่ระบบเดิมถูกยกเลิก กรุณากดปุ่มเข้าสู่ระบบอีกครั้ง';
    case 'auth/operation-not-allowed':
      return 'วิธีเข้าสู่ระบบนี้ยังไม่ได้เปิดใช้งานใน Firebase Console (Authentication → Sign-in method)';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
    case 'auth/email-already-in-use':
      return 'อีเมลนี้ถูกใช้งานแล้ว กรุณาสลับไปแท็บเข้าสู่ระบบ';
    case 'auth/weak-password':
      return 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร (แนะนำ 8 ตัวอักษรขึ้นไป)';
    case 'auth/invalid-email':
      return 'รูปแบบอีเมลไม่ถูกต้อง กรุณากรอกอีเมลจริง เช่น name@example.com';
    case 'auth/too-many-requests':
      return 'มีความพยายามเข้าสู่ระบบหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่';
    case 'auth/network-request-failed':
      return 'ไม่สามารถเชื่อมต่อเครือข่ายได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่';
    case 'auth/internal-error':
      return 'เกิดข้อผิดพลาดระหว่างเปิดหน้าต่างเข้าสู่ระบบ Google (auth/internal-error) กรุณาลองเปิดแอปในแท็บใหม่ หรือใช้วิธีอีเมลและรหัสผ่าน';
    default:
      return code
        ? `ไม่สามารถเข้าสู่ระบบได้ในขณะนี้ (${code}) กรุณาลองใหม่อีกครั้ง`
        : 'ไม่สามารถเข้าสู่ระบบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง';
  }
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('jobs');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [roleLoading, setRoleLoading] = useState(false);
  const [isHrStaff, setIsHrStaff] = useState(false);
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);

  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>('');
  const [applicants, setApplicants] = useState<ApplicantRecord[]>([]);
  const [hrStaffList, setHrStaffList] = useState<HrStaffMember[]>([]);

  // Test Firestore connection once at startup
  useEffect(() => {
    void testConnection();
  }, []);

  // Load public job board from Firestore
  const fetchJobs = async () => {
    const path = 'jobs';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) =>
        mapJobDoc(d.id, d.data() as Record<string, unknown>)
      );
      setJobs(list);
      setSelectedJobTitle((prev) =>
        prev && list.some((j) => j.title === prev) ? prev : (list[0]?.title ?? '')
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setJobsLoaded(true);
    }
  };

  useEffect(() => {
    void fetchJobs();
  }, []);

  const resolveUserRole = async (nextUser: User | null) => {
    setUser(nextUser);
    if (!nextUser || !nextUser.email || !nextUser.emailVerified) {
      setIsHrStaff(false);
      setIsOwnerAdmin(false);
      setApplicants([]);
      setHrStaffList([]);
      setRoleLoading(false);
      setAuthReady(true);
      return;
    }

    setRoleLoading(true);
    const emailKey = normalizeEmailKey(nextUser.email);
    const owner = emailKey === BOOTSTRAP_ADMIN_EMAIL;
    setIsOwnerAdmin(owner);

    if (owner) {
      setIsHrStaff(true);
      setRoleLoading(false);
      setAuthReady(true);
      return;
    }

    try {
      const staffSnap = await getDoc(doc(db, 'hrStaff', emailKey));
      setIsHrStaff(staffSnap.exists());
    } catch (error) {
      console.error('Role lookup failed:', error);
      setIsHrStaff(false);
    } finally {
      setRoleLoading(false);
      setAuthReady(true);
    }
  };

  // Auth listener & role check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setAuthError('');
      void resolveUserRole(nextUser);
    });
    return unsubscribe;
  }, []);

  // Fetch scoped applications based on verified role
  const fetchApplications = async (currentUser: User, hr: boolean) => {
    const path = 'applications';
    try {
      const q = hr
        ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
        : query(
            collection(db, path),
            where('applicantUid', '==', currentUser.uid),
            limit(50)
          );
      const snap = await getDocs(q);
      const records = snap.docs.map((d) =>
        mapApplicationDoc(
          d.id,
          d.data() as Record<string, unknown>,
          currentUser.uid
        )
      );
      setApplicants(records);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  // Fetch HR staff list for Owner Admin only
  const fetchHrStaff = async () => {
    const path = 'hrStaff';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      const list: HrStaffMember[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          email: String(data.email ?? d.id),
          displayName: String(data.displayName ?? ''),
          addedBy: String(data.addedBy ?? ''),
        };
      });
      setHrStaffList(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  useEffect(() => {
    if (!authReady || roleLoading || !user || !user.emailVerified) return;
    void fetchApplications(user, isHrStaff);
    if (isOwnerAdmin) {
      void fetchHrStaff();
    }
  }, [authReady, roleLoading, user, isHrStaff, isOwnerAdmin]);

  const handleSignInGoogle = async () => {
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google sign-in failed:', error);
      const message = mapAuthError(error);
      if (message) setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignInEmail = async (email: string, password: string) => {
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignUpEmail = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(credential.user, { displayName });
      }
      await sendEmailVerification(credential.user);
      setAuthNotice(
        `สร้างบัญชีสำเร็จแล้ว กรุณาเปิดอีเมล ${email} และกดลิงก์ยืนยันตัวตนก่อนเข้าใช้งาน`
      );
      await resolveUserRole(credential.user);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthNotice(`ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ ${email} แล้ว กรุณาตรวจสอบกล่องจดหมายของคุณ`);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(`ส่งอีเมลยืนยันไปที่ ${auth.currentUser.email ?? ''} อีกครั้งแล้ว`);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await auth.currentUser.reload();
      const refreshed = auth.currentUser;
      if (!refreshed.emailVerified) {
        setAuthError('ยังไม่พบการยืนยันอีเมล กรุณากดลิงก์ในอีเมลของคุณแล้วลองกดตรวจสอบอีกครั้ง');
        return;
      }
      await refreshed.getIdToken(true);
      await resolveUserRole(refreshed);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    setAuthNotice('');
    await signOut(auth);
    if (activeScreen === 'hr') {
      setActiveScreen('jobs');
    }
  };

  const handleNavigate = (screen: Screen) => {
    setAuthError('');
    setAuthNotice('');
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyJob = (job: JobPosting) => {
    setSelectedJobTitle(job.title);
    handleNavigate('apply');
  };

  // ---------- Job CRUD (HR only) ----------
  const handleAddJob = async (payload: Omit<JobPosting, 'id'>) => {
    const id = generateJobId(payload.title);
    const path = `jobs/${id}`;
    try {
      await setDoc(doc(db, 'jobs', id), {
        title: clampString(payload.title, 160),
        category: payload.category,
        categoryLabel: clampString(payload.categoryLabel, 60),
        categoryShortLabel: clampString(payload.categoryShortLabel, 40),
        employmentType: clampString(payload.employmentType, 80),
        branches: clampString(payload.branches, 160),
        salaryRange: clampString(payload.salaryRange, 80),
        salaryShort: clampString(payload.salaryShort, 60),
        defaultExpectedSalary: clampString(payload.defaultExpectedSalary, 40),
        description: clampString(payload.description, 1000),
        urgent: Boolean(payload.urgent),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await fetchJobs();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateJob = async (updated: JobPosting) => {
    const path = `jobs/${updated.id}`;
    try {
      await updateDoc(doc(db, 'jobs', updated.id), {
        title: clampString(updated.title, 160),
        category: updated.category,
        categoryLabel: clampString(updated.categoryLabel, 60),
        categoryShortLabel: clampString(updated.categoryShortLabel, 40),
        employmentType: clampString(updated.employmentType, 80),
        branches: clampString(updated.branches, 160),
        salaryRange: clampString(updated.salaryRange, 80),
        salaryShort: clampString(updated.salaryShort, 60),
        defaultExpectedSalary: clampString(updated.defaultExpectedSalary, 40),
        description: clampString(updated.description, 1000),
        urgent: Boolean(updated.urgent),
        updatedAt: serverTimestamp(),
      });
      await fetchJobs();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteJob = async (id: string) => {
    const path = `jobs/${id}`;
    try {
      await deleteDoc(doc(db, 'jobs', id));
      await fetchJobs();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSeedInitialJobs = async () => {
    try {
      const batch = writeBatch(db);
      for (const job of INITIAL_JOBS) {
        batch.set(doc(db, 'jobs', job.id), {
          title: job.title,
          category: job.category,
          categoryLabel: job.categoryLabel,
          categoryShortLabel: job.categoryShortLabel,
          employmentType: job.employmentType,
          branches: job.branches,
          salaryRange: job.salaryRange,
          salaryShort: job.salaryShort,
          defaultExpectedSalary: job.defaultExpectedSalary,
          description: job.description,
          urgent: Boolean(job.urgent),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await fetchJobs();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'jobs');
    }
  };

  // ---------- Application Actions ----------
  const handleSubmitApplication = async (data: {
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
  }): Promise<ApplicantRecord> => {
    const suffix = `${Date.now().toString(36).toUpperCase().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
    const id = `KNC-2026-${suffix}`;
    const submittedDate = formatThaiShortDate(new Date());
    const path = `applications/${id}`;
    const applicantUid = user?.emailVerified ? user.uid : 'guest';
    const safeAge =
      typeof data.age === 'number' && Number.isFinite(data.age)
        ? Math.min(80, Math.max(15, Math.round(data.age)))
        : undefined;

    const payload: Record<string, unknown> = {
      applicantUid,
      jobId: data.jobId,
      jobTitle: clampString(data.jobTitle, 160),
      fullName: clampString(data.fullName, 160),
      nickname: clampString(data.nickname, 60),
      phone: clampString(data.phone, 32),
      email: clampString(data.email, 160),
      availability: clampString(data.availability, 80),
      expectedSalary: clampString(data.expectedSalary, 40),
      experienceSummary: clampString(data.experienceSummary, 2000),
      resumeFileName: clampString(data.resumeFileName, 200),
      resumeFileSize: clampString(data.resumeFileSize, 40),
      status: 'pending',
      submittedDate,
      interviewConfirmed: false,
      note: 'ฝ่ายบุคคลกำลังตรวจสอบข้อมูลและจะติดต่อกลับทางโทรศัพท์',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (safeAge !== undefined) {
      payload.age = safeAge;
    }

    try {
      await setDoc(doc(db, 'applications', id), payload);
      const created: ApplicantRecord = {
        id,
        applicantUid,
        jobId: data.jobId,
        jobTitle: data.jobTitle,
        fullName: data.fullName,
        nickname: data.nickname,
        age: safeAge,
        phone: data.phone,
        email: data.email,
        availability: data.availability,
        expectedSalary: data.expectedSalary,
        experienceSummary: data.experienceSummary,
        resumeFileName: data.resumeFileName,
        resumeFileSize: data.resumeFileSize,
        status: 'pending',
        submittedDate,
        interviewConfirmed: false,
        note: 'ฝ่ายบุคคลกำลังตรวจสอบข้อมูลและจะติดต่อกลับทางโทรศัพท์',
        isCurrentApplicant: Boolean(user?.emailVerified && applicantUid === user.uid),
        createdAtMs: Date.now(),
      };
      if (isHrStaff || created.isCurrentApplicant) {
        setApplicants((prev) => [created, ...prev]);
      }
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleConfirmInterview = async (id: string) => {
    const path = `applications/${id}`;
    try {
      await updateDoc(doc(db, 'applications', id), {
        interviewConfirmed: true,
        updatedAt: serverTimestamp(),
      });
      setApplicants((prev) =>
        prev.map((a) => (a.id === id ? { ...a, interviewConfirmed: true } : a))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleScheduleInterview = async (
    id: string,
    payload: {
      interviewDate: string;
      interviewFullDate: string;
      interviewTime: string;
      interviewLocation: string;
    }
  ) => {
    const today = formatThaiShortDate(new Date());
    const path = `applications/${id}`;
    try {
      await updateDoc(doc(db, 'applications', id), {
        status: 'interview',
        screenedDate: today,
        interviewDate: clampString(payload.interviewDate, 40),
        interviewFullDate: clampString(payload.interviewFullDate, 80),
        interviewTime: clampString(payload.interviewTime, 40),
        interviewLocation: clampString(payload.interviewLocation, 160),
        interviewConfirmed: false,
        updatedAt: serverTimestamp(),
      });
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status: 'interview',
                screenedDate: a.screenedDate ?? today,
                interviewDate: payload.interviewDate,
                interviewFullDate: payload.interviewFullDate,
                interviewTime: payload.interviewTime,
                interviewLocation: payload.interviewLocation,
                interviewConfirmed: false,
              }
            : a
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleMarkPassed = async (
    id: string,
    startDate: string,
    branch: string
  ) => {
    const today = formatThaiShortDate(new Date());
    const path = `applications/${id}`;
    try {
      await updateDoc(doc(db, 'applications', id), {
        status: 'passed',
        resultDate: today,
        startDate: clampString(startDate, 40),
        branch: clampString(branch, 120),
        updatedAt: serverTimestamp(),
      });
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status: 'passed',
                resultDate: today,
                startDate,
                branch,
              }
            : a
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // ---------- HR Staff Registry Actions (Owner Admin only) ----------
  const handleAddHrStaff = async (email: string, displayName: string) => {
    if (!user) return;
    const emailKey = normalizeEmailKey(email);
    const path = `hrStaff/${emailKey}`;
    try {
      await setDoc(doc(db, 'hrStaff', emailKey), {
        email: emailKey,
        displayName: clampString(displayName, 120),
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await fetchHrStaff();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleRemoveHrStaff = async (email: string) => {
    const emailKey = normalizeEmailKey(email);
    const path = `hrStaff/${emailKey}`;
    try {
      await deleteDoc(doc(db, 'hrStaff', emailKey));
      await fetchHrStaff();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const myApplications = applicants
    .filter((a) => a.isCurrentApplicant)
    .slice()
    .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0) || b.id.localeCompare(a.id));

  const renderMainContent = () => {
    if (activeScreen === 'jobs') {
      if (!jobsLoaded) {
        return (
          <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin md:px-gutter-lg py-6 md:py-10 flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 h-72 rounded-xl bg-light-surface-container animate-pulse" />
              <div className="lg:col-span-6 h-72 lg:h-96 rounded-xl bg-light-surface-container animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-80 rounded-xl bg-light-surface-container animate-pulse" />
              <div className="h-80 rounded-xl bg-light-surface-container animate-pulse" />
            </div>
          </main>
        );
      }
      return (
        <>
          <JobOpeningsScreen
            jobs={jobs}
            onApplyJob={handleApplyJob}
            isHrStaff={isHrStaff}
            onGoToHr={() => handleNavigate('hr')}
          />
          <footer className="w-full max-w-6xl mx-auto px-page-margin md:px-gutter-lg pb-10 pt-5 border-t border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-3 text-light-on-surface-variant">
            <span className="font-label text-label-sm">
              © ไก่นำโชค · สวัสดิการประกันสังคมและอื่นๆ ตามที่กฎหมายกำหนด
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('hr')}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary underline underline-offset-4 transition-colors cursor-pointer"
            >
              สำหรับพนักงาน / ฝ่ายบุคคล (HR)
            </button>
          </footer>
        </>
      );
    }

    if (activeScreen === 'apply') {
      if (!jobsLoaded) {
        return (
          <main className="flex-1 w-full max-w-2xl mx-auto px-page-margin md:px-gutter-lg py-section flex flex-col gap-4">
            <div className="h-96 rounded-xl bg-light-surface-container animate-pulse" />
          </main>
        );
      }
      return (
        <JobApplicationScreen
          jobs={jobs}
          selectedJobTitle={selectedJobTitle}
          defaultFullName={user?.displayName ?? ''}
          defaultEmail={user?.email ?? ''}
          onSelectJobTitle={setSelectedJobTitle}
          onSubmitApplication={handleSubmitApplication}
          onGoToJobs={() => handleNavigate('jobs')}
        />
      );
    }

    if (!authReady || roleLoading) {
      return (
        <main className="flex-1 w-full max-w-3xl mx-auto px-page-margin md:px-gutter-lg py-section flex flex-col gap-4">
          <div className="h-56 rounded-xl bg-light-surface-container animate-pulse" />
        </main>
      );
    }

    const renderAuthGate = (mode: 'applicant' | 'hr-login' | 'hr-denied' | 'unverified') => (
      <AuthGateCard
        mode={mode}
        currentEmail={user?.email}
        busy={authBusy}
        error={authError}
        notice={authNotice}
        onSignInGoogle={handleSignInGoogle}
        onSignInEmail={handleSignInEmail}
        onSignUpEmail={handleSignUpEmail}
        onResetPassword={handleResetPassword}
        onResendVerification={handleResendVerification}
        onRefreshVerification={handleRefreshVerification}
        onSignOut={handleSignOut}
        onBackToJobs={() => handleNavigate('jobs')}
      />
    );

    if (activeScreen === 'status') {
      if (!user) return renderAuthGate('applicant');
      if (!user.emailVerified) return renderAuthGate('unverified');
      return (
        <ApplicationStatusScreen
          applications={myApplications}
          onConfirmInterview={handleConfirmInterview}
          onGoToJobs={() => handleNavigate('jobs')}
        />
      );
    }

    // HR Portal (Strictly Protected)
    if (!user) return renderAuthGate('hr-login');
    if (!user.emailVerified) return renderAuthGate('unverified');
    if (!isHrStaff) return renderAuthGate('hr-denied');

    return (
      <HrDashboardScreen
        applicants={applicants}
        jobs={jobs}
        isOwnerAdmin={isOwnerAdmin}
        hrStaffList={hrStaffList}
        onAddJob={handleAddJob}
        onUpdateJob={handleUpdateJob}
        onDeleteJob={handleDeleteJob}
        onSeedInitialJobs={handleSeedInitialJobs}
        onAddHrStaff={handleAddHrStaff}
        onRemoveHrStaff={handleRemoveHrStaff}
        onScheduleInterview={handleScheduleInterview}
        onMarkPassed={handleMarkPassed}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        userEmail={user?.email}
        userDisplayName={user?.displayName}
        isHrStaff={isHrStaff}
        onSignIn={() => handleNavigate('hr')}
        onSignOut={handleSignOut}
      />
      {renderMainContent()}
    </div>
  );
}
