/** All date/time helpers work on Asia/Kolkata (IST), the office timezone. */
const IST_OFFSET_MINUTES = 330;

export function nowIst(): Date {
  const now = new Date();
  return new Date(now.getTime() + (IST_OFFSET_MINUTES + now.getTimezoneOffset()) * 60000);
}

export function todayIso(): string {
  const d = nowIst();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** DSR must be filled between 6:00 PM and 6:30 PM IST. */
export function submissionStatus(entryDate: string): "On time" | "Late" | "Early" | "Backdated" {
  const today = todayIso();
  if (entryDate < today) return "Backdated";
  const d = nowIst();
  const minutes = d.getHours() * 60 + d.getMinutes();
  if (minutes < 18 * 60) return "Early";
  if (minutes <= 18 * 60 + 30) return "On time";
  return "Late";
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
