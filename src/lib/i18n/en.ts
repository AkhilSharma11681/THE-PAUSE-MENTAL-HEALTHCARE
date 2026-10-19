import type {
  ClinicianType,
  AppointmentMode,
  AppointmentStatus,
  Language,
} from "@prisma/client";

const common = {
  appName: "THE PAUSE",
  loading: "Please wait...",
  sessions: (n: number) => `${n} ${n === 1 ? "session" : "sessions"}`,
};

const login = {
  title: "Sign in — THE PAUSE",
  heading: "Sign in",
  description: "We will email you a link. There is no password.",
  emailLabel: "Email",
  emailPlaceholder: "you@example.com",
  sendLink: "Send link",
};

const checkEmail = {
  title: "Check your email — THE PAUSE",
  heading: "Sign in",
  body: "If that address can receive a link, it is on its way. The link works for 15 minutes.",
};

const loginError = {
  title: "Link error — THE PAUSE",
  heading: "Sign in",
  alert: "That link did not work. Please request a new one.",
  requestLink: "Request a new link",
};

const header = {
  skipToContent: "Skip to content",
  logoAriaLabel: "THE PAUSE Home",
  signOut: "Sign out",
};

const dashboard = {
  title: "Dashboard — THE PAUSE",
  heading: "Dashboard",
  emptyState: "Nothing here yet.",
  bookingOpensSoon: "Booking opens soon.",
  guardianNotAvailable: "Guardian access is not available yet.",
  yourProfile: "Your profile",
  yourAppointments: "Your appointments",
  ourClinicians: "Our clinicians",
  cliniciansEmptyState: "Clinicians will appear here once they are verified.",
};

const profile = {
  title: "Profile — THE PAUSE",
  heading: "Profile",
  guardianNotAvailable: "Guardian access is not available yet.",
  underageNotAvailable: "Booking for people under 18 is not available yet.",
  dobLabel: "Date of birth",
  dobHint: "Used to confirm eligibility for booking.",
  cityLabel: "City",
  cityHint: "Optional.",
  saveProfile: "Save profile",
  saving: "Saving...",
  saved: "Details saved.",
  failedToSave: "Failed to save profile.",
  dobRequired: "Date of birth is required",
  invalidProfileData: "Invalid profile data.",
  invalidDob: "Invalid date of birth.",
  dobPast: "Date of birth must be in the past.",
  dobAfter1900: "Date of birth must be after 1900.",
};

const booking = {
  title: "Book Session — THE PAUSE",
  backToClinicians: "← Back to clinicians",
  notTakingPatients: "Not taking new patients right now.",
  completeProfilePrefix: "Please complete ",
  completeProfileLink: "your profile",
  completeProfileSuffix: " before booking a session.",
  underageNotAvailable: "Booking for people under 18 is not available yet.",
  availableSessions: "Available sessions",
  noSlots: "No available times in the next 14 days.",
  modeLegend: "Appointment mode",
  modeOnline: "Online",
  modeInPerson: "At the clinic",
  book: "Book",
  booking: "Booking...",
  guardianViewOnly: "Guardian accounts may only view.",
  adultRequired: "An adult profile is required to book a session.",
  invalidParameters: "Invalid booking request parameters.",
  maxActiveBookings: (max: number) =>
    `You already have ${max} active upcoming appointments.`,
  clinicianNotTaking: "This clinician is not taking new appointments right now.",
  paymentNotAvailable: "Payment is not available yet.",
  slotNoLongerAvailable:
    "That time slot is no longer available. Please pick another.",
  slotJustTaken: "That time was just taken. Please pick another.",
  patientConflict: "You already have a booking at that time.",
  bookingError: "Unable to complete booking. Please try again.",
};

const appointments = {
  title: "Appointments — THE PAUSE",
  backToDashboard: "← Back to dashboard",
  heading: "Your appointments",
  booked: "Booked.",
  guardianNotAvailable: "Guardian access is not available yet.",
  caption: "Your appointments",
  colTime: "Time (IST)",
  colClinician: "Clinician",
  colMode: "Mode",
  colStatus: "Status",
  colActions: "Actions",
  noAppointments: "No appointments.",
  joiningDetailsPlaceholder: "[Joining details to be added]",
  cancel: "Cancel",
  cancelling: "Cancelling...",
  cancelFailed: "Unable to cancel appointment.",
  profileNotFound: "Patient profile not found.",
  idRequired: "Appointment ID is required.",
  cannotCancel: "Appointment not found or cannot be cancelled.",
  cancelError: "Unable to cancel appointment. Please try again.",
  statusCancelledByAdmin: "Cancelled by admin",
  statusNoShow: "No show",
};

const clinicianType: Record<ClinicianType, string> = {
  COUNSELOR: "Counsellor",
  PSYCHOLOGIST: "Psychologist",
  CHILD_PSYCHOLOGIST: "Child psychologist",
  PSYCHIATRIST: "Psychiatrist",
};

const appointmentMode: Record<AppointmentMode, string> = {
  VIDEO: "Online",
  IN_PERSON: "At the clinic",
  AUDIO: "Audio",
  CHAT: "Chat",
};

const appointmentStatusPatient: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  CANCELLED_BY_PATIENT: "Cancelled by you",
  CANCELLED_BY_CLINICIAN: "Cancelled by clinician",
  NO_SHOW_PATIENT: "No show",
  NO_SHOW_CLINICIAN: "No show",
};

const appointmentStatusClinician: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  CANCELLED_BY_PATIENT: "Cancelled by patient",
  CANCELLED_BY_CLINICIAN: "Cancelled by you",
  NO_SHOW_PATIENT: "No-show",
  NO_SHOW_CLINICIAN: "No-show",
};

const language: Record<Language, string> = {
  EN: "English",
  HI: "Hindi",
  PA: "Punjabi",
  TA: "Tamil",
  BN: "Bengali",
  OTHER: "Other",
};

const enums = {
  clinicianType,
  appointmentMode,
  appointmentStatus: appointmentStatusPatient,
  appointmentStatusPatient,
  appointmentStatusClinician,
  language,
};

const dates = {
  weekdays: {
    long: [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    short: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
  months: {
    long: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    short: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
  },
  timeSuffix: "IST",
  am: "AM",
  pm: "PM",
};

export const en = {
  common,
  login,
  checkEmail,
  loginError,
  header,
  dashboard,
  profile,
  booking,
  appointments,
  enums,
  dates,
};
