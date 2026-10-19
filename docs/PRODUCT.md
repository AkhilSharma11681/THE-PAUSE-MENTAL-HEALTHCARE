# THE PAUSE -- Product Specification & Vision

## 1. Product Vision

**THE PAUSE** is an accessible, human-centric mental healthcare platform built for urban India. It offers **flexible-hours online mental healthcare** seamlessly connected to a flagship physical clinic in **Dwarka, Delhi**. 

Traditional therapy platforms force people into rigid 10 AM – 6 PM working-hour slots, fail to support late-night anxiety or early-morning panic, and offer purely virtual care with no physical anchor for acute consultations or prescriptions. 

THE PAUSE solves this by:
1. **Unconstrained Flexible Booking**: Real availability across non-traditional hours (early morning, late evening, night hours) accommodating Indian working professionals, students, and caregivers.
2. **Hybrid Continuity**: Patients can consult online via secure video, audio, or chat, or transition to in-person sessions at our Dwarka clinic when deeper care or psychiatric evaluation is required.
3. **Safety-First Architecture**: Integrated standardized assessments, automatic crisis safety protocols, and compassionate check-ins that do not leave patients alone between sessions.

---

## 2. User Roles

### 2.1 Patient (`PATIENT`)
- Adults and verified minors seeking counseling, psychotherapy, or psychiatric support.
- Able to take standardized assessments (PHQ-9, GAD-7), match with verified clinicians, book flexible slots, complete secure payments via UPI/cards, attend video/audio/chat/in-person sessions, and view personal progress.

### 2.2 Clinician (`CLINICIAN`)
- Licensed counselors, clinical psychologists (RCI-registered), child psychologists, and psychiatrists (NMC/State Medical Council-registered).
- Able to configure custom availability rules (including night slots and emergency exceptions), conduct teleconsultations, record encrypted session notes, review patient assessment trends, and flag crisis interventions.

### 2.3 Admin (`ADMIN`)
- Clinical directors and operational administrators.
- Responsible for vetting clinician credentials (verifying RCI/NMC registrations), reviewing career applications, managing scheduling disputes and refunds, and auditing system events.
- **Strict Clinical Boundary**: Admins have **zero access** to patient clinical session notes or private medical content.

---

## 3. V1 Scope vs. Later Scope

### 3.1 In Scope for V1

| Feature | Description | Status |
|---------|-------------|--------|
| **Flexible Booking at Any Time** | Booking system supporting any hour of the day (including late-night 11 PM – 2 AM and early-morning 5 AM – 8 AM slots) across video, audio, chat, and in-person modes. | **V1 Core** |
| **Short Assessment with Matching** | Quick standardized PHQ-9 (depression) and GAD-7 (anxiety) questionnaire flow with automated score calculation, clinical severity tiering, and intelligent clinician matching based on needs, language, and budget. | **V1 Core** |
| **Progress Tracking** | Longitudinal tracking of PHQ-9 and GAD-7 scores over time, enabling patients and their clinicians to objectively observe recovery and therapy outcomes. | **V1 Core** |
| **WhatsApp Check-ins** | Automated, respectful session reminders, intake link dispatches, and day-after check-in messages via official WhatsApp Business API integration. | **V1 Core** |
| **Crisis Safety Flow** | Automated escalation triggered when PHQ-9 item 9 is scored > 0, an in-app crisis button is tapped, or a clinician flags an emergency. Shows 24/7 verified Indian crisis helplines (Tele-MANAS 14416, KIRAN 1800-599-0019) and notifies designated crisis responders. | **V1 Core** |
| **Online + Clinic Hybrid Model** | Scheduling accommodates both virtual appointments (telehealth video/audio) and physical in-person appointments at the Dwarka, Delhi clinic under a single unified record. | **V1 Core** |

---

### 3.2 Deferred to Later Versions (Post-V1)

The following capabilities are explicitly out of scope for V1 and marked for subsequent phases:

- [ ] **E-Prescription & Pharmacy Delivery Integration** *(Later)*: Digital signing of Schedule X/psychiatric medication prescriptions and door-step delivery integration with pharmacy networks.
- [ ] **Group Therapy & Support Circles** *(Later)*: Multi-participant video rooms and moderated community support groups.
- [ ] **Corporate B2B EAP Programs** *(Later)*: Corporate employee assistance program dashboards, employer billing, and aggregated wellness reporting.
- [ ] **AI-Assisted Note Summarization** *(Later)*: Ambient clinical documentation assistance (subject to clinician review and explicit consent).
- [ ] **Insurance / TPA Cashless Claims** *(Later)*: Direct integration with Indian health insurers for outpatient mental health claims reimbursement.
- [ ] **Native Mobile iOS/Android Apps** *(Later)*: Dedicated native mobile applications (V1 is a responsive PWA-ready web application).

---

## 4. Before public launch

- [ ] consent capture, privacy policy, terms, lawyer review.
- [ ] IP-based rate limit or CAPTCHA for /careers, because the current limit is per email only.

---

## 5. Business rules to confirm

The following operational and scheduling rules are implemented in code and require founder review and commercial confirmation:

1. **Minimum lead time (`MIN_LEAD_MINUTES = 120`)**:
   - Patients cannot book appointments starting less than 2 hours (120 minutes) from the time of booking.
   - Prevents unnotified last-minute appointments for clinicians.

2. **Booking horizon (`MAX_DAYS_AHEAD = 14`)**:
   - Availability windows and generated slots are published up to 14 days in advance from the current date.
   - Limits stale or unattended long-horizon schedule bookings.

3. **Maximum active bookings (`MAX_ACTIVE_BOOKINGS_PER_PATIENT = 3`)**:
   - A single patient may hold a maximum of 3 upcoming confirmed appointments simultaneously.
   - Prevents calendar hoarding or mass bookings.

4. **Slot stepping equals session duration**:
   - Slots start at the clinician's availability window start and step forward strictly by `sessionDurationMinutes` (30, 45, 50, or 60 minutes).
   - Only slots fitting entirely within the availability window are generated.

5. **Free bookings while `sessionPricePaise` is 0**:
   - Appointments with `sessionPricePaise = 0` are confirmed immediately without a payment requirement.

6. **No payments yet**:
   - Booking is refused for clinicians whose `sessionPricePaise > 0` ("Payment is not available yet") until payment gateway integration is completed.

7. **No cancellation policy or refunds yet**:
   - Patients can cancel future confirmed appointments freely; no cancellation fees, penalty windows, or refund calculations are applied at this stage.

8. **Joining details placeholder**:
   - Confirmed appointments display `[Joining details to be added]` until video conferencing links and physical clinic room dispatching are integrated.


