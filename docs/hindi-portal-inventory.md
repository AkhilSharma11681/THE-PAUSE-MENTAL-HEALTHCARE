# THE PAUSE — Portal Text Inventory for Hindi Translation

This document contains a complete inventory of user-facing English strings across the patient and clinician portals, authentication flows, error states, and shared UI components in **THE PAUSE**, prepared for Hindi translation.

---

## 1. Login Screen
- **Route**: `/login`
- **File path**: [`src/app/login/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/login/page.tsx)

### User-Visible English Strings
- **Page Title**: `Sign in — THE PAUSE`
- **Heading 1**: `Sign in`
- **Instructional Body**: `We will email you a link. There is no password.`
- **Input Label**: `Email`
- **Input Placeholder**: `you@example.com`
- **Button**: `Send link`
- **Root Layout Meta Description (fallback)**: `THE PAUSE is a mental healthcare platform connecting individuals in India with qualified clinicians for therapy, assessments, and ongoing support.`

### Strings Built from Variables or Plurals
- None.

### Date, Time and Currency Formatting
- None.

---

## 2. Check Email Screen (Magic Link Sent)
- **Route**: `/login/check-email`
- **File path**: [`src/app/login/check-email/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/login/check-email/page.tsx)

### User-Visible English Strings
- **Page Title**: `Check your email — THE PAUSE`
- **Heading 1**: `Sign in`
- **Message Body**: `If that address can receive a link, it is on its way. The link works for 15 minutes.`

### Strings Built from Variables or Plurals
- None.

### Date, Time and Currency Formatting
- `15 minutes`: Hardcoded English duration text embedded in body copy.

---

## 3. Login Error Screen
- **Route**: `/login/error`
- **File path**: [`src/app/login/error/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/login/error/page.tsx)

### User-Visible English Strings
- **Page Title**: `Link error — THE PAUSE`
- **Heading 1**: `Sign in`
- **Alert Message**: `That link did not work. Please request a new one.`
- **Button Link**: `Request a new link`

### Strings Built from Variables or Plurals
- None.

### Date, Time and Currency Formatting
- None.

---

## 4. Authentication Messages (Magic Link Email)
- **Route**: Outbound Email (NextAuth / Resend Provider)
- **File path**: [`src/lib/auth.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/lib/auth.ts)

### User-Visible English Strings
- **Email Subject**: `Sign in to THE PAUSE`
- **Email Title**: `Sign in to THE PAUSE`
- **Email Instructions**: `Click the link below to sign in. The link works for 15 minutes:`
- **Email Security Disclaimer**: `If you did not request this link, you can safely ignore this email.`

### Strings Built from Variables or Plurals
- Template:
  ```text
  Sign in to THE PAUSE

  Click the link below to sign in. The link works for 15 minutes:
  {url}

  If you did not request this link, you can safely ignore this email.
  ```

### Date, Time and Currency Formatting
- `15 minutes`: Hardcoded English duration string.

---

## 5. Post-Login Role Dispatch
- **Route**: `/auth/redirect`
- **File path**: [`src/app/auth/redirect/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/auth/redirect/page.tsx), [`src/modules/auth/require-role.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/modules/auth/require-role.ts)

### User-Visible English Strings
- Immediate server redirect to role home (`/workspace`, `/dashboard`, or `/admin`); no visible strings rendered on screen.
- Role internal names in database (`Role` enum): `PATIENT`, `CLINICIAN`, `ADMIN`, `GUARDIAN`.

---

## 6. Patient Dashboard
- **Route**: `/dashboard`
- **File path**: [`src/app/dashboard/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/page.tsx), [`src/app/dashboard/layout.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/layout.tsx)

### User-Visible English Strings
- **Page Title**: `Dashboard — THE PAUSE`
- **Heading 1**: `Dashboard`
- **Empty State**: `Nothing here yet.`
- **Subtext**: `Booking opens soon.`
- **Guardian Access Notice**: `Guardian access is not available yet.`
- **Navigation Link 1**: `Your profile`
- **Navigation Link 2**: `Your appointments`
- **Heading 2**: `Our clinicians`
- **Clinicians Empty State**: `Clinicians will appear here once they are verified.`
- **Clinician Type Labels** (via `formatClinicianType` in `src/modules/clinicians/transition.ts`):
  - `Counsellor`
  - `Psychologist`
  - `Child psychologist`
  - `Psychiatrist`

### Strings Built from Variables or Plurals
- Clinician Card Name Link: `{clinician.user.name}`
- Clinician Card Subtitle: `{formatClinicianType(clinician.type)}`

### Date, Time and Currency Formatting
- None.

---

## 7. Patient Profile
- **Route**: `/dashboard/profile`
- **File path**: [`src/app/dashboard/profile/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/profile/page.tsx), [`src/app/dashboard/profile/ProfileForm.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/profile/ProfileForm.tsx), [`src/app/dashboard/actions.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/actions.ts)

### User-Visible English Strings
- **Page Title**: `Profile — THE PAUSE`
- **Heading 1**: `Profile`
- **Guardian Access Guard**: `Guardian access is not available yet.`
- **Underage Access Guard**: `Booking for people under 18 is not available yet.`
- **Input Label 1**: `Date of birth`
- **Input Hint 1**: `Used to confirm eligibility for booking.`
- **Input Label 2**: `City`
- **Input Hint 2**: `Optional.`
- **Button (idle)**: `Save profile`
- **Button (submitting)**: `Saving...`
- **Success Alert**: `Details saved.`
- **Error Fallback**: `Failed to save profile.`
- **Server Validation Errors**:
  - `Date of birth is required`
  - `Invalid profile data.`
  - `Invalid date of birth.`
  - `Date of birth must be in the past.`
  - `Date of birth must be after 1900.`

### Strings Built from Variables or Plurals
- Alert Display: `{errorMessage}`
- Alert Display: `{successMessage}`

### Date, Time and Currency Formatting
- Date of birth input uses HTML5 native date format `YYYY-MM-DD` (`formatDobForInput(dob)`), no localized text display.

---

## 8. Clinician Profile and Slot Booking
- **Route**: `/dashboard/clinicians/[id]`
- **File path**: [`src/app/dashboard/clinicians/[id]/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/clinicians/[id]/page.tsx), [`src/app/dashboard/clinicians/[id]/SlotBookingItem.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/clinicians/[id]/SlotBookingItem.tsx), [`src/app/dashboard/actions.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/actions.ts)

### User-Visible English Strings
- **Page Title**: `Book Session — THE PAUSE`
- **Back Link**: `← Back to clinicians`
- **Heading 1**: `{clinician.user.name}`
- **Clinician Type Subtitle**: `{formatClinicianType(clinician.type)}`
- **Status Notice (not accepting)**: `Not taking new patients right now.`
- **Status Notice (profile incomplete prefix)**: `Please complete `
- **Status Notice (profile link text)**: `your profile`
- **Status Notice (profile incomplete suffix)**: ` before booking a session.`
- **Status Notice (underage)**: `Booking for people under 18 is not available yet.`
- **Heading 2**: `Available sessions`
- **Empty Slots Notice**: `No available times in the next 14 days.`
- **Date Section Heading (H3)**: `{group.displayDate}`
- **Fieldset Legend (sr-only)**: `Appointment mode`
- **Mode Radio Option 1**: `Online`
- **Mode Radio Option 2**: `At the clinic`
- **Button (idle)**: `Book`
- **Button (booking)**: `Booking...`
- **Guardian View Notice**: `Guardian accounts may only view.`
- **Server Booking Error Messages**:
  - `An adult profile is required to book a session.`
  - `Invalid booking request parameters.`
  - `This clinician is not taking new appointments right now.`
  - `Payment is not available yet.`
  - `That time slot is no longer available. Please pick another.`
  - `That time was just taken. Please pick another.`
  - `You already have a booking at that time.`
  - `Unable to complete booking. Please try again.`

### Strings Built from Variables or Plurals
- Clinician Name: `{clinician.user.name}`
- Clinician Type: `{formatClinicianType(clinician.type)}`
- Max Booking Limit Error:
  - Template: `You already have {MAX_ACTIVE_BOOKINGS_PER_PATIENT} active upcoming appointments.`
  - Example: `You already have 3 active upcoming appointments.`
- Slot Time Label: `{timeLabel}` (e.g., `10:00 AM IST`)
- Grouped Date Heading: `{group.displayDate}` (e.g., `Monday, 19 October 2026`)

### Date, Time and Currency Formatting
- **Date Header (`getIstDateInfo`)**:
  - Code: `new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(date)`
  - Hardcoded to `"en-IN"` English formatting (e.g., "Monday, 19 October 2026").
- **Time Label (`formatIstTime`)**:
  - Code: `new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(date) + " IST"`
  - Hardcoded to `"en-US"` English formatting with hardcoded `" IST"` string suffix (e.g., "10:00 AM IST").
- **Currency**:
  - Currently blocked with message: `Payment is not available yet.` `sessionPricePaise` in paise integer (no currency symbol formatted yet).

---

## 9. Patient Appointments List
- **Route**: `/dashboard/appointments`
- **File path**: [`src/app/dashboard/appointments/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/appointments/page.tsx), [`src/app/dashboard/appointments/CancelAppointmentButton.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/appointments/CancelAppointmentButton.tsx), [`src/app/dashboard/actions.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/dashboard/actions.ts)

### User-Visible English Strings
- **Page Title**: `Appointments — THE PAUSE`
- **Back Link**: `← Back to dashboard`
- **Heading 1**: `Your appointments`
- **Booking Confirmation Banner**: `Booked.`
- **Guardian Access Notice**: `Guardian access is not available yet.`
- **Table Caption (sr-only)**: `Your appointments`
- **Table Header 1**: `Time (IST)`
- **Table Header 2**: `Clinician`
- **Table Header 3**: `Mode`
- **Table Header 4**: `Status`
- **Table Header 5 (sr-only)**: `Actions`
- **Empty State**: `No appointments.`
- **Placeholder in Cell**: `[Joining details to be added]`
- **Mode Labels (`formatMode`)**:
  - `Online`
  - `At the clinic`
- **Status Labels (`formatStatus`)**:
  - `Confirmed`
  - `Pending payment`
  - `Cancelled by you`
  - `Cancelled by clinician`
  - `Cancelled by admin`
  - `Completed`
  - `Expired`
  - `No show`
- **Cancel Button (idle)**: `Cancel`
- **Cancel Button (cancelling)**: `Cancelling...`
- **Cancel Error Fallback**: `Unable to cancel appointment.`
- **Server Action Cancellation Errors**:
  - `Patient profile not found.`
  - `Appointment ID is required.`
  - `Appointment not found or cannot be cancelled.`
  - `Unable to cancel appointment. Please try again.`

### Strings Built from Variables or Plurals
- Time Cell: `{formatIstDateTime(appt.startsAt)}`
- Clinician Name: `{appt.clinicianProfile.user.name}`
- Mode Cell: `{formatMode(appt.mode)}`
- Status Cell: `{formatStatus(appt.status)}`

### Date, Time and Currency Formatting
- **DateTime (`formatIstDateTime`)**:
  - Date part: `new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }).format(date)` -> e.g. "19 Oct 2026"
  - Time part: `new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(date)` -> e.g. "10:00 AM"
  - Combined Template: `${d}, ${t} IST` -> e.g. "19 Oct 2026, 10:00 AM IST". Hardcoded English month and AM/PM tokens.

---

## 10. Clinician Workspace ("Today", Upcoming, Recent)
- **Route**: `/workspace`
- **File path**: [`src/app/workspace/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/page.tsx), [`src/app/workspace/layout.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/layout.tsx), [`src/app/workspace/ClinicianCancelButton.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/ClinicianCancelButton.tsx), [`src/app/workspace/actions.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/actions.ts)

### User-Visible English Strings
- **Page Title**: `Workspace — THE PAUSE`
- **Heading 1**: `Today`
- **Current Date Subtitle**: `{formatIstDate(now)}`
- **Navigation Link 1**: `Patients`
- **Navigation Link 2**: `Manage availability →`
- **Section 1 Heading (H2)**: `Today`
- **Section 1 Table Caption (sr-only)**: `Today's sessions`
- **Table Headers**:
  - `Time (IST)`
  - `Patient`
  - `Mode`
  - `Status`
  - `Action`
- **Today Empty State**: `No sessions today.`
- **Footnote**: `The patient is not notified automatically yet.`
- **Section 2 Heading (H2)**: `Upcoming`
- **Upcoming Empty State**: `No upcoming sessions.`
- **Upcoming Date Subheadings (H3)**: `{dateStr}` (e.g. `Tuesday, 20 October 2026`)
- **Upcoming Table Caption (sr-only template)**: `Sessions on {dateStr}`
- **Section 3 Heading (H2)**: `Recent`
- **Recent Empty State**: `No recent sessions.`
- **Recent Table Caption (sr-only)**: `Recent sessions`
- **Shared Mode Labels (`formatModeLabel` in `src/modules/availability/day-groups.ts`)**:
  - `Online`
  - `At the clinic`
  - `Audio`
  - `Chat`
- **Shared Status Labels (`formatStatusLabel` in `src/modules/availability/day-groups.ts`)**:
  - `Confirmed`
  - `Completed`
  - `Cancelled by patient`
  - `Cancelled by you`
  - `No-show`
  - `Cancelled by admin`
  - `Pending payment`
  - `Expired`
- **Clinician Cancellation Dialog**:
  - Trigger Button: `Cancel session`
  - Dialog Title: `Cancel session`
  - Dialog Description: `Cancel this session? The patient will see it as cancelled.`
  - Dismiss Button: `Keep session`
  - Confirm Button (idle): `Cancel session`
  - Confirm Button (cancelling): `Cancelling...`
  - Error Fallback: `Unable to cancel session.`
- **Server Action Cancellation Errors**:
  - `Clinician profile not found.`
  - `Invalid appointment ID.`
  - `Appointment not found.`
  - `Only future confirmed sessions can be cancelled.`
  - `Unable to cancel. Please try again.`

### Strings Built from Variables or Plurals
- Subtitle: `{formatIstDate(now)}`
- Date Group Subheading: `{dateStr}`
- Upcoming Table Caption: `Sessions on ${dateStr}`
- Row Time (Today/Upcoming): `{formatIst(appt.startsAt)}`
- Row Time (Recent): `${formatIstDate(appt.startsAt)}, ${formatIst(appt.startsAt)}`
- Patient Name: `{appt.patientProfile.user.name}`
- Mode Badge: `{formatModeLabel(appt.mode)}`
- Status Badge: `{formatStatusLabel(appt.status)}`

### Date, Time and Currency Formatting
- **Time (`formatIst`)**:
  - Hardcoded AM/PM logic: `${hours}:${minutes} ${ampm}` (e.g., "10:00 PM").
  - Hardcoded English AM/PM string.
- **Date (`formatIstDate`)**:
  - Hardcoded English day and month arrays:
    - Days: `Sunday`, `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`
    - Months: `January`, `February`, `March`, `April`, `May`, `June`, `July`, `August`, `September`, `October`, `November`, `December`
  - Hardcoded template: `${dayName}, ${dayNum} ${monthName} ${year}` (e.g., "Monday, 19 October 2026").
- **Currency**: None.

---

## 11. Clinician Patients List
- **Route**: `/workspace/patients`
- **File path**: [`src/app/workspace/patients/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/patients/page.tsx), [`src/modules/availability/day-groups.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/modules/availability/day-groups.ts)

### User-Visible English Strings
- **Page Title**: `Workspace — THE PAUSE` (inherited from layout)
- **Back Link**: `← Back to Today`
- **Heading 1**: `Patients`
- **Table Caption (sr-only)**: `Patients`
- **Table Header 1**: `Name`
- **Table Header 2**: `Sessions`
- **Table Header 3**: `Last session`
- **Table Header 4**: `Next session`
- **Empty State**: `No patients yet.`
- **Patient Name Fallback**: `Unknown`
- **Session Date Fallback**: `None`

### Strings Built from Variables or Plurals
- Patient Name: `{p.name}`
- Sessions Count: `{p.sessionsCount}` (Integer count; requires Hindi plural template, e.g. `{n} सत्र`)
- Last Session: `{p.lastSession}` (Template: formatted date or fallback string `None`)
- Next Session: `{p.nextSession}` (Template: formatted date or fallback string `None`)

### Date, Time and Currency Formatting
- Dates formatted via `formatIstDate(date)` (hardcoded English weekday and month names).
- Session count is a raw integer under column header "Sessions".

---

## 12. Clinician Availability & Preferences
- **Route**: `/workspace/availability`
- **File path**: [`src/app/workspace/availability/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/availability/page.tsx), [`src/app/workspace/availability/AvailabilityClient.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/availability/AvailabilityClient.tsx), [`src/app/workspace/actions.ts`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/workspace/actions.ts)

### User-Visible English Strings
- **Page Title**: `Workspace — THE PAUSE` (inherited from layout)
- **Back Link**: `← Back to Today`
- **Heading 1**: `Availability & Preferences`
- **Subtitle**: `Configure your working hours and session settings.`
- **Section 1 Heading (H2)**: `Session Preferences`
- **Checkbox Label**: `Accepting new patients`
- **Select Label**: `Session Length`
- **Duration Options**:
  - `30 minutes`
  - `45 minutes`
  - `50 minutes`
  - `60 minutes`
- **Preferences Button (idle)**: `Save preferences`
- **Preferences Button (saving)**: `Saving...`
- **Preferences Success Alert**: `Preferences saved.`
- **Preferences Error Fallback**: `Failed to save preferences.`
- **Section 2 Heading (H2)**: `Weekly Availability Rules`
- **Rules Empty State**: `No availability rules set. Add your recurring working hours below.`
- **Weekday Headings**:
  - `Sunday`
  - `Monday`
  - `Tuesday`
  - `Wednesday`
  - `Thursday`
  - `Friday`
  - `Saturday`
- **Badge (midnight crossing)**: `(next day)`
- **Rule Action Button**: `Delete`
- **Rule Delete Success Alert**: `Availability rule removed.`
- **Rule Delete Error Fallback**: `Failed to delete availability rule.`
- **Section 3 Heading (H2)**: `Add Availability Rule`
- **Select Label**: `Weekday`
- **Time Input Label 1**: `Start time (24h)`
- **Time Input Placeholder 1**: `09:00`
- **Time Input Label 2**: `End time (24h)`
- **Time Input Placeholder 2**: `17:00`
- **Form Hint**: `A slot that ends after midnight is fine, for example 22:00 to 01:00.`
- **Add Rule Button (idle)**: `Add rule`
- **Add Rule Button (adding)**: `Adding...`
- **Add Rule Success Alert**: `Availability rule added.`
- **Add Rule Error Fallback**: `Failed to add availability rule.`
- **Server Action Validation Errors**:
  - `Clinician profile not found.`
  - `Invalid day or time format.`
  - `Start time and end time cannot be equal.`
  - `Minutes must be between 0 and 1439.`
  - `This availability rule overlaps with an existing rule.`
  - `Rule ID is required.`
  - `Session duration must be 30, 45, 50, or 60 minutes`
  - `Invalid preferences input.`

### Strings Built from Variables or Plurals
- Rule Time Display: `${startStr} – ${endStr}`
- Day Group Heading: `{group.name}`
- Duration Templates: `{n} minutes` (30, 45, 50, 60)

### Date, Time and Currency Formatting
- Weekdays: Hardcoded English string array `WEEKDAYS`.
- Time format: 24-hour military notation `HH:MM`.
- Duration options: Hardcoded English text `"30 minutes"`, etc.

---

## 13. Shared Shell & UI Components

### A. AppHeader
- **File path**: [`src/components/shell/AppHeader.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/shell/AppHeader.tsx)
- **Skip Link**: `Skip to content`
- **Logo Link `aria-label`**: `THE PAUSE Home`
- **Sign Out Button**: `Sign out`
- **User Email Display**: `{userEmail}`

### B. CrisisBar (Global Top Bar)
- **File path**: [`src/components/ui/CrisisBar.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/CrisisBar.tsx)
- **Region `aria-label`**: `Emergency and crisis assistance`
- **Distress Prompt (mobile)**: `Distress? Call `
- **Distress Prompt (desktop)**: `If you are in distress, call `
- **Tele-MANAS Phone Link**: `Tele-MANAS 14416`
- **Hours Notice (mobile)**: ` (free, 24x7)`
- **Hours Notice (desktop)**: ` (free, 24x7).`
- **Danger Prompt (mobile)**: `Immediate danger? Call `
- **Danger Prompt (desktop)**: `In immediate danger, call `
- **Emergency Number Link**: `112`
- **Desktop Period**: `.`

### C. Navbar (Bilingual Component)
- **File path**: [`src/components/ui/Navbar.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Navbar.tsx)
- **Logo Link `aria-label` (English)**: `THE PAUSE homepage`
- **Logo Link `aria-label` (Hindi)**: `THE PAUSE होमपेज`
- **Nav `aria-label` (English)**: `Language selection`
- **Nav `aria-label` (Hindi)**: `भाषा चयन`
- **Language Switch Button (to English)**: `English`
- **Language Switch Button (to Hindi)**: `हिन्दी`

### D. Footer (Bilingual Component)
- **File path**: [`src/components/ui/Footer.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Footer.tsx)
- **Disclaimer (English)**: `THE PAUSE is not an emergency service.`
- **Disclaimer (Hindi)**: `THE PAUSE कोई इमरजेंसी सेवा नहीं है।`
- **Distress Help (English)**: `If you are in distress, call `
- **Distress Help (Hindi)**: `अगर आप बहुत परेशान हैं, तो Tele-MANAS `
- **Tele-MANAS Number**: `14416`
- **Distress Suffix (English)**: ` (free, 24x7). In immediate danger, call `
- **Distress Suffix (Hindi)**: ` पर कॉल करें (फ़्री, 24x7)। तुरंत ख़तरा हो तो `
- **Emergency Number (English)**: `112.`
- **Emergency Number (Hindi)**: `112।`
- **Dwarka Clinic Line (English)**: `Dwarka clinic: [Clinic address to be added] · [Clinic phone to be added] · [Clinic hours to be added]`
- **Dwarka Clinic Line (Hindi)**: `द्वारका क्लिनिक: [Clinic address to be added] · [Clinic phone to be added] · [Clinic hours to be added]`
- **Copyright**: `© THE PAUSE`

### E. Dialog Component
- **File path**: [`src/components/ui/Dialog.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Dialog.tsx)
- **Close Button `aria-label`**: `Close dialog`

### F. Button Component
- **File path**: [`src/components/ui/Button.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Button.tsx)
- **Loading Spinner Text**: `Please wait...`

### G. Logo Component
- **File path**: [`src/components/ui/Logo.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Logo.tsx)
- **Image `aria-label` & Wordmark**: `THE PAUSE`

### H. Global Root Layout
- **File path**: [`src/app/layout.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/layout.tsx)
- **Default Site Title**: `THE PAUSE — Mental Healthcare Platform`
- **Default Meta Description**: `THE PAUSE is a mental healthcare platform connecting individuals in India with qualified clinicians for therapy, assessments, and ongoing support.`

### I. 404 Not Found Page
- **File path**: [`src/app/not-found.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/not-found.tsx)
- **Page Title**: `Not Found — THE PAUSE`
- **Heading**: `404`
- **Message**: `This page could not be found.`
- **Button Link**: `Return home`

---

## 14. Enum Display Labels, Days & Month Names

### A. Clinician Types (`ClinicianType` enum in `src/modules/clinicians/transition.ts`)
- `COUNSELOR`: `Counsellor`
- `PSYCHOLOGIST`: `Psychologist`
- `CHILD_PSYCHOLOGIST`: `Child psychologist`
- `PSYCHIATRIST`: `Psychiatrist`

### B. Verification Statuses (`VerificationStatus` enum in `src/modules/clinicians/transition.ts`)
- `PENDING`: `Pending`
- `VERIFIED`: `Verified`
- `SUSPENDED`: `Suspended`
- `REJECTED`: `Rejected`

### C. Registration Statuses (`getRegistrationStatus` in `src/modules/clinicians/transition.ts`)
- `Not required`
- `On file`
- `Not on file`

### D. Days of the Week (`src/modules/availability/day-groups.ts`, `AvailabilityClient.tsx`)
- `Sunday`
- `Monday`
- `Tuesday`
- `Wednesday`
- `Thursday`
- `Friday`
- `Saturday`

### E. Months of the Year (`src/modules/availability/day-groups.ts`)
- `January`, `February`, `March`, `April`, `May`, `June`, `July`, `August`, `September`, `October`, `November`, `December`

### F. Time Suffixes (`src/modules/availability/day-groups.ts`)
- `AM`
- `PM`

### G. Appointment Modes (`AppointmentMode` enum)
- `VIDEO`: `Online`
- `IN_PERSON`: `At the clinic`
- `AUDIO`: `Audio`
- `CHAT`: `Chat`

### H. Appointment Statuses (`AppointmentStatus` enum)
- `CONFIRMED`: `Confirmed`
- `PENDING_PAYMENT`: `Pending payment`
- `CANCELLED_BY_PATIENT`: `Cancelled by you` (patient view) / `Cancelled by patient` (clinician view)
- `CANCELLED_BY_CLINICIAN`: `Cancelled by clinician` (patient view) / `Cancelled by you` (clinician view)
- `CANCELLED_BY_ADMIN`: `Cancelled by admin`
- `COMPLETED`: `Completed`
- `EXPIRED`: `Expired`
- `NO_SHOW`: `No show` / `No-show`

---

## Architectural Analysis & Translation Strategy

### A. How is the Hindi landing page implemented today?
The Hindi landing page is implemented as a **separate route `/hi` with a duplicated page file** ([`src/app/hi/page.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/hi/page.tsx)).
1. **No external i18n library**: The repository uses zero third-party internationalization packages (no `next-intl`, `react-i18next`, or `formatjs`).
2. **Duplicate static tree**: `src/app/hi/page.tsx` reproduces the layout and structure of `src/app/page.tsx` with static Hindi text strings and the `lang="hi"` / `font-devanagari` attributes.
3. **Component prop branching**: Shared header/footer components ([`Navbar.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Navbar.tsx) and [`Footer.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/ui/Footer.tsx)) accept an optional `currentLang?: 'en' | 'hi'` prop and branch internally using ternary expressions (`isHindi ? ... : ...`).
4. **Metadata alternates**: Both `/` and `/hi` export metadata with `alternates: { languages: { en: '/', hi: '/hi' } }`.

---

### B. What is the least risky way to give portal routes a Hindi version without duplicating every page?

#### Recommended Architecture: Cookie & Profile-Driven Dictionary Pattern (Zero Route Rewriting)
Rather than introducing dynamic route folder migration (`src/app/[locale]/...`)—which would rewrite routing, break NextAuth callback redirection, require middleware URL rewrites, and complicate server actions—the least risky path given Next.js 16 and the current project rules is **Dictionary-driven localization with cookie and database preference**:

1. **Leverage Existing Database Schema**:
   The `User` model in `prisma/schema.prisma` already defines a `preferredLanguage Language @default(EN)` field with `HI` as an enum variant.
2. **Locale Resolution**:
   - For authenticated users: Derived directly from the user's database session (`session.user.preferredLanguage`).
   - For unauthenticated users (e.g. `/login`): Read from a lightweight cookie `NEXT_LOCALE` (defaulting to `en`).
3. **Structured Messages Catalog**:
   - Create typed dictionary files: `src/lib/i18n/messages/en.ts` and `src/lib/i18n/messages/hi.ts`.
   - Provide a lightweight server helper `getDictionary(locale)` and a client Context/hook `useTranslations()` or prop passing.
4. **Localized Formatting Utilities**:
   - Update `formatIst`, `formatIstDate`, and `formatIstDateTime` in `src/modules/availability/day-groups.ts` to accept `locale: 'en' | 'hi'`, using Devanagari numerals or Hindi month/day names via standard `Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', ...)`.
5. **Language Toggle**:
   - Add a clean, accessible language switcher to [`AppHeader.tsx`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/components/shell/AppHeader.tsx) and [`LoginPage`](file:///Users/akhilsharma/Documents/THE-PAUSE-MENTAL-HEALTHCARE/src/app/login/page.tsx) that sets the cookie and updates `User.preferredLanguage` via a simple server action.

#### Files that would change (Future Implementation):
- **New message dictionary files**:
  - `src/lib/i18n/index.ts`
  - `src/lib/i18n/en.ts`
  - `src/lib/i18n/hi.ts`
- **Shell & Navigation**:
  - `src/components/shell/AppHeader.tsx` (add language toggle & localize sign out/skip link)
  - `src/components/ui/CrisisBar.tsx` (localize distress and 112 copy)
  - `src/components/ui/Button.tsx` (localize "Please wait...")
  - `src/components/ui/Dialog.tsx` (localize close dialog label)
- **Authentication**:
  - `src/app/login/page.tsx`
  - `src/app/login/check-email/page.tsx`
  - `src/app/login/error/page.tsx`
  - `src/lib/auth.ts` (email verification subject and body based on user preference or cookie)
- **Patient Portal Screens & Actions**:
  - `src/app/dashboard/layout.tsx`
  - `src/app/dashboard/page.tsx`
  - `src/app/dashboard/profile/page.tsx`
  - `src/app/dashboard/profile/ProfileForm.tsx`
  - `src/app/dashboard/clinicians/[id]/page.tsx`
  - `src/app/dashboard/clinicians/[id]/SlotBookingItem.tsx`
  - `src/app/dashboard/appointments/page.tsx`
  - `src/app/dashboard/appointments/CancelAppointmentButton.tsx`
  - `src/app/dashboard/actions.ts` (localized return error strings)
- **Clinician Workspace Screens & Actions**:
  - `src/app/workspace/layout.tsx`
  - `src/app/workspace/page.tsx`
  - `src/app/workspace/ClinicianCancelButton.tsx`
  - `src/app/workspace/patients/page.tsx`
  - `src/app/workspace/availability/page.tsx`
  - `src/app/workspace/availability/AvailabilityClient.tsx`
  - `src/app/workspace/actions.ts` (localized return error strings)
- **Shared Helpers & Formatters**:
  - `src/modules/availability/day-groups.ts` (`formatIst`, `formatIstDate`, `formatModeLabel`, `formatStatusLabel`, `summarizePatients`)
  - `src/modules/clinicians/transition.ts` (`formatClinicianType`, `formatVerificationStatus`)

---

### C. Strings Coming from the Database or Enums Requiring a Display-Label Map

| Database Enum / Entity Field | Internal Code Value | English Display Label | Required Hindi Translation Map |
| :--- | :--- | :--- | :--- |
| **ClinicianType** | `COUNSELOR` | Counsellor | परामर्शदाता / काउंसलर |
| **ClinicianType** | `PSYCHOLOGIST` | Psychologist | मनोवैज्ञानिक |
| **ClinicianType** | `CHILD_PSYCHOLOGIST` | Child psychologist | बाल मनोवैज्ञानिक |
| **ClinicianType** | `PSYCHIATRIST` | Psychiatrist | मनोचिकित्सक |
| **AppointmentMode** | `VIDEO` | Online | ऑनलाइन |
| **AppointmentMode** | `IN_PERSON` | At the clinic | क्लिनिक में |
| **AppointmentMode** | `AUDIO` | Audio | ऑडियो |
| **AppointmentMode** | `CHAT` | Chat | चैट |
| **AppointmentStatus** | `CONFIRMED` | Confirmed | पुष्ट / कन्फ़र्म |
| **AppointmentStatus** | `PENDING_PAYMENT` | Pending payment | भुगतान लंबित |
| **AppointmentStatus** | `CANCELLED_BY_PATIENT` | Cancelled by you *(patient)* / Cancelled by patient *(clinician)* | आपके द्वारा रद्द / मरीज़ द्वारा रद्द |
| **AppointmentStatus** | `CANCELLED_BY_CLINICIAN` | Cancelled by clinician *(patient)* / Cancelled by you *(clinician)* | चिकित्सक द्वारा रद्द / आपके द्वारा रद्द |
| **AppointmentStatus** | `CANCELLED_BY_ADMIN` | Cancelled by admin | व्यवस्थापक द्वारा रद्द |
| **AppointmentStatus** | `COMPLETED` | Completed | पूर्ण |
| **AppointmentStatus** | `EXPIRED` | Expired | समय समाप्त |
| **AppointmentStatus** | `NO_SHOW` / `NO_SHOW_PATIENT` | No-show / No show | उपस्थित नहीं हुए |
| **VerificationStatus** | `PENDING` | Pending | लंबित |
| **VerificationStatus** | `VERIFIED` | Verified | सत्यापित |
| **VerificationStatus** | `SUSPENDED` | Suspended | निलंबित |
| **VerificationStatus** | `REJECTED` | Rejected | अस्वीकृत |
| **Role** | `PATIENT` | Patient | मरीज़ / सेवाग्राही |
| **Role** | `CLINICIAN` | Clinician | चिकित्सक / थेरेपिस्ट |
| **Role** | `GUARDIAN` | Guardian | अभिभावक |
| **Role** | `ADMIN` | Admin | व्यवस्थापक |
| **Language** | `EN` | English | English |
| **Language** | `HI` | Hindi | हिन्दी |
| **Language** | `PA` | Punjabi | ਪੰਜਾਬੀ |
| **Language** | `TA` | Tamil | தமிழ் |
| **Language** | `BN` | Bengali | বাংলা |
| **Language** | `OTHER` | Other | अन्य |
| **Database Placeholder** | `[Joining details to be added]` | [Joining details to be added] | [जुड़ने का विवरण जोड़ा जाएगा] |
| **Database Fallback** | `Unknown` | Unknown | अज्ञात |
| **Database Fallback** | `None` | None | कोई नहीं |
| **Clinic Placeholders** | `[Clinic address to be added]` | [Clinic address to be added] | [क्लिनिक का पता जोड़ा जाएगा] |
| **Clinic Placeholders** | `[Clinic phone to be added]` | [Clinic phone to be added] | [क्लिनिक का फ़ोन नंबर जोड़ा जाएगा] |
| **Clinic Placeholders** | `[Clinic hours to be added]` | [Clinic hours to be added] | [क्लिनिक का समय जोड़ा जाएगा] |

---

## 15. Total String Count Summary

| Surface / Category | File Path | Unique String Count |
| :--- | :--- | :--- |
| **1. Login** | `src/app/login/page.tsx` | 6 |
| **2. Check Email** | `src/app/login/check-email/page.tsx` | 3 |
| **3. Login Error** | `src/app/login/error/page.tsx` | 4 |
| **4. Auth Email Message** | `src/lib/auth.ts` | 4 |
| **5. Patient Dashboard** | `src/app/dashboard/page.tsx`, `layout.tsx` | 9 |
| **6. Patient Profile** | `src/app/dashboard/profile/page.tsx`, `ProfileForm.tsx` | 17 |
| **7. Clinician Booking** | `src/app/dashboard/clinicians/[id]/page.tsx`, `SlotBookingItem.tsx` | 24 |
| **8. Patient Appointments** | `src/app/dashboard/appointments/page.tsx`, `CancelAppointmentButton.tsx` | 30 |
| **9. Clinician Workspace** | `src/app/workspace/page.tsx`, `layout.tsx`, `ClinicianCancelButton.tsx` | 31 |
| **10. Clinician Patients** | `src/app/workspace/patients/page.tsx` | 10 |
| **11. Availability & Prefs** | `src/app/workspace/availability/page.tsx`, `AvailabilityClient.tsx` | 39 |
| **12. Shared Shell & UI** | `AppHeader.tsx`, `CrisisBar.tsx`, `Navbar.tsx`, `Footer.tsx`, `Dialog.tsx`, `Button.tsx`, `Logo.tsx`, `layout.tsx`, `not-found.tsx` | 33 |
| **13. Enums, Days & Months** | `src/modules/clinicians/transition.ts`, `src/modules/availability/day-groups.ts` | 34 |
| **Total Inventory Count** | Entire Portal & Shared Scope | **244** |
