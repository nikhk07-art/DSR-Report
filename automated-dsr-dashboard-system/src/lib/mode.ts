/** True when a Postgres database is configured for this deployment. */
export function isDbEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * With no database the portal runs in "Google Sheet mode": the sheet becomes
 * the storage engine. Employees come from the static roster in code, and DSR
 * entries are written to / read from the Apps Script Web App.
 */
export function storageMode(): "database" | "sheet" {
  return isDbEnabled() ? "database" : "sheet";
}
