import { requireRole } from "@/modules/auth";

export default async function WorkspacePage() {
  await requireRole(["CLINICIAN"]);

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full"
    >
      <h1 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-semibold mb-4">
        Today
      </h1>
      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">Appointments</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Time
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Patient
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Mode
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                colSpan={4}
                className="p-6 text-center text-[var(--color-text-muted)]"
              >
                No appointments.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
