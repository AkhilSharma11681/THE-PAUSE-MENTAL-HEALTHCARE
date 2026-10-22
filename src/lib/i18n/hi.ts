import type { Dictionary } from "./types";

export const hi: Dictionary = {
  common: {
    appName: "THE PAUSE",
    loading: "Please wait...",
    sessions: (n: number) => `${n} ${n === 1 ? "session" : "sessions"}`,
  },
  login: {
    title: "Sign in — THE PAUSE",
    heading: "Sign in",
    description: "We will email you a link. There is no password.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    sendLink: "Send link",
  },
  checkEmail: {
    title: "Check your email — THE PAUSE",
    heading: "Sign in",
    body: "If that address can receive a link, it is on its way. The link works for 15 minutes.",
  },
  loginError: {
    title: "Link error — THE PAUSE",
    heading: "Sign in",
    alert: "That link did not work. Please request a new one.",
    requestLink: "Request a new link",
  },
  header: {
    skipToContent: "Skip to content",
    logoAriaLabel: "THE PAUSE Home",
    signOut: "Sign out",
  },
  dashboard: {
    title: "Dashboard — THE PAUSE",
    heading: "Dashboard",
    emptyState: "Nothing here yet.",
    bookingOpensSoon: "Booking opens soon.",
    guardianNotAvailable: "Guardian access is not available yet.",
    yourProfile: "Your profile",
    yourAppointments: "Your appointments",
    ourClinicians: "Our clinicians",
    cliniciansEmptyState: "Clinicians will appear here once they are verified.",
  },
  profile: {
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
    preferredNameLabel: "Preferred name (optional)",
    preferredNameHint:
      "Shown to your clinician instead of your email. Use any name you are comfortable with.",
    preferredNameTooLong: "Preferred name must not exceed 60 characters.",
    preferredNameInvalidChars: "Preferred name contains invalid characters.",
  },
  booking: {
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
  },
  appointments: {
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
    cancel: "Cancel",
    cancelling: "Cancelling...",
    cancelFailed: "Unable to cancel appointment.",
    profileNotFound: "Patient profile not found.",
    idRequired: "Appointment ID is required.",
    cannotCancel: "Appointment not found or cannot be cancelled.",
    cancelError: "Unable to cancel appointment. Please try again.",
    statusCancelledByAdmin: "Cancelled by admin",
    statusNoShow: "No show",
  },
  workspace: {
    title: "Workspace — THE PAUSE",
    heading: "Today",
    patients: "Patients",
    manageAvailability: "Manage availability →",
    todayHeading: "Today",
    todayCaption: "Today's sessions",
    colTime: "Time (IST)",
    colPatient: "Patient",
    colMode: "Mode",
    colStatus: "Status",
    colAction: "Action",
    noSessionsToday: "No sessions today.",
    upcomingHeading: "Upcoming",
    noUpcomingSessions: "No upcoming sessions.",
    upcomingCaption: (dateStr: string) => `Sessions on ${dateStr}`,
    recentHeading: "Recent",
    noRecentSessions: "No recent sessions.",
    recentCaption: "Recent sessions",
    cancelSession: "Cancel session",
    dialogTitle: "Cancel session",
    dialogDescription:
      "Cancel this session? The patient will see it as cancelled.",
    keepSession: "Keep session",
    cancelling: "Cancelling...",
    cancelFailed: "Unable to cancel session.",
    clinicianProfileNotFound: "Clinician profile not found.",
    invalidAppointmentId: "Invalid appointment ID.",
    appointmentNotFound: "Appointment not found.",
    onlyFutureCanBeCancelled: "Only future confirmed sessions can be cancelled.",
    cancelError: "Unable to cancel. Please try again.",
    unnamedPatient: "Patient",
  },
  patients: {
    backToToday: "← Back to Today",
    heading: "Patients",
    caption: "Patients",
    colName: "Name",
    colSessions: "Sessions",
    colLastSession: "Last session",
    colNextSession: "Next session",
    noPatients: "No patients yet.",
    nameUnknown: "Unknown",
    none: "None",
    unnamedPatient: "Patient",
  },
  availability: {
    backToToday: "← Back to Today",
    heading: "Availability & Preferences",
    subtitle: "Configure your working hours and session settings.",
    preferencesHeading: "Session Preferences",
    acceptingNewPatients: "Accepting new patients",
    sessionLength: "Session Length",
    durationMinutes: (n: number) => `${n} minutes`,
    savePreferences: "Save preferences",
    saving: "Saving...",
    preferencesSaved: "Preferences saved.",
    failedToSavePreferences: "Failed to save preferences.",
    rulesHeading: "Weekly Availability Rules",
    noRules: "No availability rules set. Add your recurring working hours below.",
    nextDayBadge: "(next day)",
    delete: "Delete",
    ruleRemoved: "Availability rule removed.",
    failedToDeleteRule: "Failed to delete availability rule.",
    addRuleHeading: "Add Availability Rule",
    weekdayLabel: "Weekday",
    startTimeLabel: "Start time (24h)",
    startTimePlaceholder: "09:00",
    endTimeLabel: "End time (24h)",
    endTimePlaceholder: "17:00",
    hint: "A slot that ends after midnight is fine, for example 22:00 to 01:00.",
    addRule: "Add rule",
    adding: "Adding...",
    ruleAdded: "Availability rule added.",
    failedToAddRule: "Failed to add availability rule.",
    clinicianProfileNotFound: "Clinician profile not found.",
    invalidDayOrTime: "Invalid day or time format.",
    startEndNotEqual: "Start time and end time cannot be equal.",
    minutesRange: "Minutes must be between 0 and 1439.",
    ruleOverlaps: "This availability rule overlaps with an existing rule.",
    ruleIdRequired: "Rule ID is required.",
    durationInvalid: "Session duration must be 30, 45, 50, or 60 minutes",
    invalidPreferences: "Invalid preferences input.",
  },
  shell: {
    crisisBar: {
      ariaLabel: "Emergency and crisis assistance",
      distressPromptMobile: "Distress? Call ",
      distressPromptDesktop: "If you are in distress, call ",
      teleManasName: "Tele-MANAS ",
      freePrefix: " (free, ",
      freeSuffixMobile: ")",
      freeSuffixDesktop: ").",
      dangerPromptMobile: "Immediate danger? Call ",
      dangerPromptDesktop: "In immediate danger, call ",
    },
    dialog: {
      closeAriaLabel: "Close dialog",
    },
    button: {
      loadingText: "Please wait...",
    },
    logo: {
      ariaLabel: "THE PAUSE",
      wordmark: "THE PAUSE",
    },
    notFound: {
      title: "Not Found — THE PAUSE",
      heading: "404",
      message: "This page could not be found.",
      returnHome: "Return home",
    },
  },
  enums: {
    clinicianType: {
      COUNSELOR: "Counsellor",
      PSYCHOLOGIST: "Psychologist",
      CHILD_PSYCHOLOGIST: "Child psychologist",
      PSYCHIATRIST: "Psychiatrist",
    },
    appointmentMode: {
      VIDEO: "Online",
      IN_PERSON: "At the clinic",
      AUDIO: "Audio",
      CHAT: "Chat",
    },
    appointmentStatus: {
      CONFIRMED: "Confirmed",
      PENDING_PAYMENT: "Pending payment",
      COMPLETED: "Completed",
      EXPIRED: "Expired",
      CANCELLED_BY_PATIENT: "Cancelled by you",
      CANCELLED_BY_CLINICIAN: "Cancelled by clinician",
      NO_SHOW_PATIENT: "No show",
      NO_SHOW_CLINICIAN: "No show",
    },
    appointmentStatusPatient: {
      CONFIRMED: "Confirmed",
      PENDING_PAYMENT: "Pending payment",
      COMPLETED: "Completed",
      EXPIRED: "Expired",
      CANCELLED_BY_PATIENT: "Cancelled by you",
      CANCELLED_BY_CLINICIAN: "Cancelled by clinician",
      NO_SHOW_PATIENT: "No show",
      NO_SHOW_CLINICIAN: "No show",
    },
    appointmentStatusClinician: {
      CONFIRMED: "Confirmed",
      PENDING_PAYMENT: "Pending payment",
      COMPLETED: "Completed",
      EXPIRED: "Expired",
      CANCELLED_BY_PATIENT: "Cancelled by patient",
      CANCELLED_BY_CLINICIAN: "Cancelled by you",
      NO_SHOW_PATIENT: "No-show",
      NO_SHOW_CLINICIAN: "No-show",
    },
    verificationStatus: {
      PENDING: "Pending",
      VERIFIED: "Verified",
      SUSPENDED: "Suspended",
      REJECTED: "Rejected",
    },
    role: {
      PATIENT: "Patient",
      CLINICIAN: "Clinician",
      GUARDIAN: "Guardian",
      ADMIN: "Admin",
    },
    language: {
      EN: "English",
      HI: "Hindi",
      PA: "Punjabi",
      TA: "Tamil",
      BN: "Bengali",
      OTHER: "Other",
    },
  },
  dates: {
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
  },
  emails: {
    patientCancellation: {
      subject: "Your session has been cancelled",
      whoCancelled: "Your clinician had to cancel this session.",
      viewAppointments: "View your appointments:",
      supportText: (teleManas: string, emergency: string) =>
        `If you need support right now, call Tele-MANAS ${teleManas} (free, 24×7). In immediate danger, call ${emergency}.`,
      text: ({
        dateTime,
        url,
        teleManas,
        emergency,
      }: {
        dateTime: string;
        url: string;
        teleManas: string;
        emergency: string;
      }) =>
        `Your clinician had to cancel this session.\n\nDate and time: ${dateTime}\n\nView your appointments: ${url}\n\nIf you need support right now, call Tele-MANAS ${teleManas} (free, 24×7). In immediate danger, call ${emergency}.`,
      html: ({
        dateTime,
        url,
        teleManas,
        emergency,
      }: {
        dateTime: string;
        url: string;
        teleManas: string;
        emergency: string;
      }) =>
        `<p>Your clinician had to cancel this session.</p><p><strong>Date and time:</strong> ${dateTime}</p><p><a href="${url}">View your appointments</a></p><p>If you need support right now, call Tele-MANAS ${teleManas} (free, 24×7). In immediate danger, call ${emergency}.</p>`,
    },
    clinicianCancellation: {
      subject: "A session has been cancelled",
      whoCancelled: "The patient cancelled this session.",
      viewWorkspace: "View your workspace:",
      text: ({ dateTime, url }: { dateTime: string; url: string }) =>
        `The patient cancelled this session.\n\nDate and time: ${dateTime}\n\nView your workspace: ${url}`,
      html: ({ dateTime, url }: { dateTime: string; url: string }) =>
        `<p>The patient cancelled this session.</p><p><strong>Date and time:</strong> ${dateTime}</p><p><a href="${url}">View your workspace</a></p>`,
    },
    patientConfirmation: {
      subject: "Your session is confirmed",
      text: ({
        dateTime,
        mode,
        url,
        teleManas,
        emergency,
      }: {
        dateTime: string;
        mode: string;
        url: string;
        teleManas: string;
        emergency: string;
      }) =>
        `Date and time: ${dateTime}\nMode: ${mode}\n\nView your appointments: ${url}\n\nIf you need support right now, call Tele-MANAS ${teleManas} (free, 24×7). In immediate danger, call ${emergency}.`,
      html: ({
        dateTime,
        mode,
        url,
        teleManas,
        emergency,
      }: {
        dateTime: string;
        mode: string;
        url: string;
        teleManas: string;
        emergency: string;
      }) =>
        `<p><strong>Date and time:</strong> ${dateTime}<br /><strong>Mode:</strong> ${mode}</p><p><a href="${url}">View your appointments</a></p><p>If you need support right now, call Tele-MANAS ${teleManas} (free, 24×7). In immediate danger, call ${emergency}.</p>`,
    },
    clinicianConfirmation: {
      subject: "A session has been booked",
      text: ({
        dateTime,
        mode,
        url,
      }: {
        dateTime: string;
        mode: string;
        url: string;
      }) =>
        `Date and time: ${dateTime}\nMode: ${mode}\n\nView your workspace: ${url}`,
      html: ({
        dateTime,
        mode,
        url,
      }: {
        dateTime: string;
        mode: string;
        url: string;
      }) =>
        `<p><strong>Date and time:</strong> ${dateTime}<br /><strong>Mode:</strong> ${mode}</p><p><a href="${url}">View your workspace</a></p>`,
    },
  },
  joining: {
    addDetails: "Add joining details",
    editDetails: "Edit joining details",
    dialogTitle: "Session joining details",
    dialogDescription:
      "Add or update the joining details that will be shown to the patient.",
    joinUrlLabel: "Session link",
    joinUrlHint: "Must be a secure https:// link (up to 2048 characters).",
    venueNoteLabel: "Venue note",
    venueNoteHint:
      "Address or instructions for the patient (up to 300 characters).",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    closeDialog: "Close dialog",
    joinSession: "Join session",
    emptyState: "Your clinician will add joining details before the session.",
    invalidUrl: "Please provide a valid https:// link with no credentials.",
    urlTooLong: "Joining link must not exceed 2048 characters.",
    noteTooLong: "Venue note must not exceed 300 characters.",
    missing: "Please provide joining details.",
    notEditable: "Session is not editable or has already ended.",
    invalidInput: "Invalid input provided.",
    saveError: "Unable to save joining details. Please try again.",
    saveFailed: "Unable to save joining details.",
  },
};
