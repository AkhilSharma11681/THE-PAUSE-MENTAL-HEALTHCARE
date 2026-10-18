import { requireRole } from "@/modules/auth";

// Strict clinical boundary: The admin area must not contain any UI, route, query, or import
// that reads or renders clinical notes or clinical records.

export default async function AdminPage() {
  await requireRole(["ADMIN"]);

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full"
    >
      <h1 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-semibold mb-4">
        Clinicians
      </h1>
      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">Clinicians</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Name
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Type
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Registration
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
                No clinicians yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
