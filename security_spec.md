# Security Specification — ไก่นำโชค (Kai Namchok) Recruitment Portal

## 1. Data Invariants
1. **Role Separation (Zero Self-Escalation)**: Only the verified bootstrapped owner admin (`salesiamfeed2026@gmail.com` with `email_verified == true`) can create, update, or delete `/hrStaff/{emailKey}` documents. General applicants cannot assign themselves HR privileges.
2. **PII Isolation on Applications**: `/applications/{applicationId}` contains PII (`email`, `phone`, `fullName`). Reads (`get` and `list`) are strictly restricted to HR staff or the exact owner (`resource.data.applicantUid == request.auth.uid`). Blanket signed-in reads are forbidden.
3. **Referential Integrity**: Creating an application requires an existing job posting (`/jobs/{jobId}`) verified via `exists()`.
4. **Immutable Ownership & Timestamps**: `applicantUid` and `createdAt` can never change after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. **State Machine Protection**:
   - Applicants must create applications with `status == 'pending'` and `interviewConfirmed == false`.
   - Applicants can ONLY update `['interviewConfirmed', 'updatedAt']` when `existing().status == 'interview'` and `existing().interviewConfirmed == false`.
   - Only HR staff can transition status (`pending` → `interview` → `passed`) and fill scheduling details.
6. **Public Job Board Safety**: `/jobs/{jobId}` is readable by the public so candidates can browse open roles, while writes (`create`, `update`, `delete`) are strictly restricted to verified HR staff.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)
1. **Self-assigned HR role**: Applicant creates `/hrStaff/attacker@example.com` → `PERMISSION_DENIED`.
2. **Email Spoofing Admin**: Unverified token (`email: 'salesiamfeed2026@gmail.com'`, `email_verified: false`) lists `/applications` → `PERMISSION_DENIED`.
3. **Cross-applicant PII read (`get`)**: User A reads User B's `/applications/KNC-2026-0482` → `PERMISSION_DENIED`.
4. **Unscoped list query (`list`)**: Applicant executes `collection('applications')` without `where('applicantUid', '==', uid)` → `PERMISSION_DENIED`.
5. **Identity spoofing on create**: Applicant creates application with `applicantUid: 'other-user-uid'` → `PERMISSION_DENIED`.
6. **State shortcutting on create**: Applicant submits application with `status: 'passed'` → `PERMISSION_DENIED`.
7. **Shadow field injection**: Applicant adds ghost field `isAdmin: true` or `isVerified: true` during create/update → `PERMISSION_DENIED`.
8. **Applicant modifying HR fields**: Applicant updates `status`, `interviewDate`, or `jobTitle` on their own application → `PERMISSION_DENIED`.
9. **Orphaned job reference**: Applicant creates application with nonexistent `jobId: 'fake-job-999'` → `PERMISSION_DENIED`.
10. **Client-forged timestamp**: Create payload passes `createdAt: '2020-01-01'` instead of `request.time` → `PERMISSION_DENIED`.
11. **Applicant editing jobs**: Non-HR user attempts `create`/`update`/`delete` on `/jobs/front-service` → `PERMISSION_DENIED`.
12. **Resource poisoning / ID poisoning**: Create with 1.5KB document ID or 5KB string inside `fullName` / `title` → `PERMISSION_DENIED`.

## 3. Red Team Audit Notes
- **Global catch-all deny**: Present at top of `match /databases/{database}/documents`.
- **Update validation wrapping**: Every `allow update` wraps all branches with `isValid[Entity](incoming())`.
- **No `incoming()` in read/delete**: Verified.
- **No blanket `allow list: if isSignedIn();`**: Verified — `applications` checks `isHrStaff() || resource.data.applicantUid == request.auth.uid`.
- **Strict key checks**: Every create checks `hasAll` + `hasOnly`; every update checks `diff().affectedKeys().hasOnly(...)`.
- **Email verification gate**: Every authenticated write and admin/HR check requires `request.auth.token.email_verified == true`.
