const IST_OFFSET_MS = 330 * 60 * 1000;

/**
 * Checks if a person is at least 18 years complete on `now`,
 * computed strictly in IST (UTC+5:30) calendar dates.
 */
export function isAdult(dateOfBirth: Date, now: Date): boolean {
  const dobIst = new Date(dateOfBirth.getTime() + IST_OFFSET_MS);
  const dobYear = dobIst.getUTCFullYear();
  const dobMonth = dobIst.getUTCMonth();
  const dobDay = dobIst.getUTCDate();

  const nowIst = new Date(now.getTime() + IST_OFFSET_MS);
  const nowYear = nowIst.getUTCFullYear();
  const nowMonth = nowIst.getUTCMonth();
  const nowDay = nowIst.getUTCDate();

  let age = nowYear - dobYear;
  if (nowMonth < dobMonth || (nowMonth === dobMonth && nowDay < dobDay)) {
    age--;
  }

  return age >= 18;
}
