/**
 * Next.js server instrumentation hook.
 *
 * Runs once at server startup to validate production environment variables
 * and fail fast before requests are served.
 */

let hasWarnedDev = false;

export async function register(): Promise<void> {
  // Only execute on Node.js runtime and skip production build phase
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.NEXT_PHASE === "phase-production-build"
  ) {
    return;
  }

  const { assertProductionEnv, warnDevEnv } = await import(
    "./modules/config/env-validation"
  );

  if (process.env.NODE_ENV === "production") {
    assertProductionEnv(process.env);
  } else if (!hasWarnedDev) {
    hasWarnedDev = true;
    const missing = warnDevEnv(process.env);
    if (missing.length > 0) {
      console.warn(
        `[CONFIG DEV] Missing environment variables: ${missing.join(", ")}`
      );
    }
  }
}
