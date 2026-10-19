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

export const en = {
  common,
  login,
  checkEmail,
  loginError,
  header,
};
