/**
 * Pure environment configuration validation module.
 *
 * This module has NO imports, NO "server-only", NO process access at import time,
 * and NO enums, allowing it to be safely executed in unit tests, edge runtimes,
 * and server startup instrumentation.
 */

/**
 * Required environment variables in production.
 */
export const REQUIRED_IN_PRODUCTION: readonly string[] = [
  "DATABASE_URL",
  "DIRECT_URL",
  "AUTH_SECRET",
  "AUTH_URL",
  "RESEND_API_KEY",
  "AUTH_EMAIL_FROM",
];

/**
 * Returns names of required production environment variables whose value is
 * undefined, empty, or whitespace-only.
 *
 * @param env - Environment variable key-value map
 * @returns Array of missing variable names
 */
export function getMissingEnv(
  env: Record<string, string | undefined>
): string[] {
  return REQUIRED_IN_PRODUCTION.filter((name) => {
    const value = env[name];
    return value === undefined || value.trim() === "";
  });
}

/**
 * Checks for environment variables that are present but configured unsafely
 * for production environments.
 *
 * Every message contains variable NAMES ONLY, never values.
 *
 * @param env - Environment variable key-value map
 * @returns Array of plain diagnostic messages containing variable names only
 */
export function getUnsafeProductionEnv(
  env: Record<string, string | undefined>
): string[] {
  const unsafe: string[] = [];

  const devRedirect = env.EMAIL_DEV_REDIRECT_TO;
  if (devRedirect !== undefined && devRedirect.trim() !== "") {
    unsafe.push(
      "EMAIL_DEV_REDIRECT_TO is set (it would reroute real patient emails)"
    );
  }

  const authFrom = env.AUTH_EMAIL_FROM;
  if (
    authFrom !== undefined &&
    authFrom.trim().toLowerCase().endsWith("@resend.dev")
  ) {
    unsafe.push(
      'AUTH_EMAIL_FROM ends with "@resend.dev" (Resend test sender only delivers to the account owner)'
    );
  }

  const authUrl = env.AUTH_URL;
  if (authUrl !== undefined && authUrl.trim() !== "") {
    const trimmed = authUrl.trim().toLowerCase();
    if (!trimmed.startsWith("https://") || trimmed.includes("localhost")) {
      unsafe.push(
        'AUTH_URL does not start with "https://" or contains "localhost"'
      );
    }
  }

  return unsafe;
}

/**
 * Validates that all required environment variables are present and safe for production.
 * Throws one Error listing missing names and unsafe-setting messages.
 * Never includes any variable values in the error message.
 *
 * @param env - Environment variable key-value map
 * @throws Error if configuration is invalid or unsafe for production
 */
export function assertProductionEnv(
  env: Record<string, string | undefined>
): void {
  const missing = getMissingEnv(env);
  const unsafe = getUnsafeProductionEnv(env);

  if (missing.length === 0 && unsafe.length === 0) {
    return;
  }

  const issues: string[] = [];
  if (missing.length > 0) {
    issues.push(`Missing required environment variables: ${missing.join(", ")}`);
  }
  if (unsafe.length > 0) {
    issues.push(`Unsafe settings: ${unsafe.join("; ")}`);
  }

  throw new Error(`Production environment configuration error: ${issues.join(". ")}`);
}

/**
 * Returns missing required variable names for non-production warning logging.
 * Pure and free of console calls.
 *
 * @param env - Environment variable key-value map
 * @returns Array of missing variable names
 */
export function warnDevEnv(
  env: Record<string, string | undefined>
): string[] {
  return getMissingEnv(env);
}
