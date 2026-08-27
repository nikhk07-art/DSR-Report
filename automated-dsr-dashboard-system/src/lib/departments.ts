export type FieldType = "text" | "textarea" | "yesno";

export type DsrField = {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
};

export type DepartmentConfig = {
  key: string;
  name: string;
  formTitle: string;
  subjectLine: string;
  sheetTab: string;
  accent: string; // tailwind classes for header background
  chip: string; // tailwind classes for small badges
  gradient: string; // tailwind gradient classes for cards
  icon: string; // emoji used across the UI
  fields: DsrField[];
};

const yes = (key: string, label: string): DsrField => ({ key, label, type: "yesno" });
const area = (key: string, label: string, placeholder?: string): DsrField => ({
  key,
  label,
  type: "textarea",
  placeholder,
});
const line = (key: string, label: string, placeholder?: string): DsrField => ({
  key,
  label,
  type: "text",
  placeholder,
});

export const DEPARTMENTS: Record<string, DepartmentConfig> = {
  sales: {
    key: "sales",
    name: "Sales",
    formTitle: "SALES DSR FORMAT",
    subjectLine: "Sales DSR — [Name] — [Date]",
    sheetTab: "Sales_DSR",
    accent: "bg-emerald-800",
    gradient: "from-emerald-500 to-teal-700",
    icon: "💼",
    chip: "bg-emerald-100 text-emerald-800 border-emerald-200",
    fields: [
      area("calls_meetings", "1. Calls / meetings done today", "Client name — purpose — outcome"),
      area("new_leads", "2. New leads added", "Lead name / source (write N if none)"),
      area("quotations", "3. Quotations prepared / shared today", "Client — value"),
      area("proposals_sent", "4. Proposals sent", "Client — proposal title"),
      area("follow_ups", "5. Follow ups done", "Client — status"),
      area("pipeline_change", "6. Pipeline stage change", "Client — old stage → new stage"),
      line("deal_closed", "7. Deal closed today", "Client + value, or N"),
      area("client_working_on", "8. Client working on", "For Manoj Sir / Atul Sir — new client or client conversation"),
      area("tomorrow_plan", "9. Tomorrow's plan", "Priority list for tomorrow"),
      area("issue_flag", "10. Any issue to flag", "Write N if none"),
    ],
  },
  events: {
    key: "events",
    name: "Events",
    formTitle: "EVENTS DSR FORMAT",
    subjectLine: "Events DSR — [Name] — [Date]",
    sheetTab: "Events_DSR",
    accent: "bg-red-900",
    gradient: "from-rose-600 to-red-900",
    icon: "🎪",
    chip: "bg-red-100 text-red-800 border-red-200",
    fields: [
      area("event_project", "1. Event / project I am working on today", "TRIDENT NEUMATIC, WEISS, SECO, Atlas Copco GECIA, STIEBEL, KSB..."),
      area("tasks_completed", "2. Tasks completed today"),
      area("quotations", "3. Quotations prepared today"),
      area("vendors_coordinated", "4. Vendors coordinated today"),
      area("client_communication", "5. Client communication done"),
      area("design_brief", "6. Design brief submitted today"),
      area("ground_issue", "7. Any issue on ground or with vendor", "Write NO if none"),
      area("pending_items", "8. Pending items", "Write NA if none"),
      area("tomorrow_plan", "9. Tomorrow's plan", "Trident Neumatic - Follow-up"),
    ],
  },
  accounts: {
    key: "accounts",
    name: "Accounts",
    formTitle: "Bookkeeping & Transaction Accounting",
    subjectLine: "Accounts DSR — [Name] — [Date]",
    sheetTab: "Accounts_DSR",
    accent: "bg-slate-700",
    gradient: "from-slate-600 to-slate-900",
    icon: "📊",
    chip: "bg-slate-100 text-slate-800 border-slate-200",
    fields: [
      area("tally_entries", "1. Accounting entries recorded in Tally today", "Daily Entries"),
      area("vendor_invoices_tds", "2. Vendor invoices / TDS entries recorded"),
      area("bookkeeping", "3. Bookkeeping"),
      area("employee_event_expense", "4. Employee event expense recorded"),
      yes("credit_card_entries", "5. Credit card entries done"),
      area("electricity_expenses", "6. Electricity expenses recorded"),
      area("telephone_expenses", "7. Telephone expenses entries recorded"),
      area("payroll_reimbursement", "8. Payroll / reimbursement entries done"),
      area("bank_reconciliation", "9. Bank reconciliation status"),
      area("tds_working", "10. TDS working"),
      area("tds_payment", "11. TDS Payment"),
      area("gst_payment", "12. GST Payment"),
      area("other_work", "13. Other Work"),
      area("ledger_discrepancy", "14. Ledger / reconciliation discrepancy found"),
      area("pending_items", "15. Pending items"),
      area("tomorrow_priority", "16. Tomorrow's priority"),
    ],
  },
  creative: {
    key: "creative",
    name: "Creative",
    formTitle: "CREATIVE DSR FORMAT",
    subjectLine: "Creative DSR — [Name] — [Date]",
    sheetTab: "Creative_DSR",
    accent: "bg-indigo-700",
    gradient: "from-indigo-500 to-violet-800",
    icon: "🎨",
    chip: "bg-indigo-100 text-indigo-800 border-indigo-200",
    fields: [
      area("briefs_received", "1. Briefs received today", "One brief per line"),
      yes("brief_in_writing", "2. Brief received in writing?"),
      area("designs_completed", "3. Designs completed and shared today", "One design per line"),
      area("revisions_done", "4. Revisions done today", "Write NA if none"),
      area("social_media_post", "5. Social media post published today", "Done / Not done + details"),
      area("designs_pending", "6. Designs pending", "Write NA if none"),
      area("brief_issue", "7. Any brief issue to flag", "Write NA if none"),
    ],
  },
  operations: {
    key: "operations",
    name: "Operations",
    formTitle: "OPERATIONS DSR FORMAT",
    subjectLine: "Operations DSR — [Name] — [Date]",
    sheetTab: "Operations_DSR",
    accent: "bg-amber-700",
    gradient: "from-amber-500 to-orange-700",
    icon: "🧭",
    chip: "bg-amber-100 text-amber-900 border-amber-200",
    fields: [
      area("event_client", "1. Event / client I am working on today"),
      area("hotels_venues", "2. Hotels / venues checked or confirmed"),
      area("vendors_confirmed", "3. Vendors confirmed today"),
      area("quotations", "4. Quotations prepared today"),
      area("flights_transport", "5. Flights / transport arranged", "Write No if none"),
      area("pi_submitted", "6. PIs submitted to Finance today", "Vendor name + amount"),
      area("bookings_pending", "7. Bookings still pending"),
      area("issue_delay", "8. Any issue or delay to flag", "Write No if none"),
      area("tomorrow_priority", "9. Tomorrow's priority"),
    ],
  },
  admin: {
    key: "admin",
    name: "Admin",
    formTitle: "ADMIN DSR FORMAT",
    subjectLine: "Admin DSR — [Name] — [Date]",
    sheetTab: "Admin_DSR",
    accent: "bg-rose-800",
    gradient: "from-fuchsia-600 to-rose-800",
    icon: "🗂️",
    chip: "bg-rose-100 text-rose-800 border-rose-200",
    fields: [
      area("team_coordination", "1. Team / hotel coordination done today"),
      area("travel_bookings", "2. Travel / hotel bookings handled"),
      area("office_admin", "3. Office administration tasks completed"),
      area("vendor_coordination", "4. Vendor / agency coordination"),
      area("documents_courier", "5. Documents / courier / compliance handled"),
      area("pending_items", "6. Pending items"),
      area("issue_flag", "7. Any issue to flag"),
      area("tomorrow_plan", "8. Tomorrow's plan"),
    ],
  },
};

export const DEPARTMENT_LIST = Object.values(DEPARTMENTS);

export function getDepartment(key: string): DepartmentConfig {
  return DEPARTMENTS[key] ?? DEPARTMENTS.admin;
}

/** Common leading columns used in every Google Sheet tab. */
export const COMMON_SHEET_HEADERS = [
  "Timestamp",
  "DSR Date",
  "Employee Name",
  "Department",
  "Submission Status",
];

export function sheetHeadersFor(dept: DepartmentConfig): string[] {
  return [
    ...COMMON_SHEET_HEADERS,
    ...dept.fields.map((f) => f.label.replace(/^\d+\.\s*/, "")),
    "Remarks",
  ];
}

export const MASTER_SHEET_HEADERS = [
  "Timestamp",
  "DSR Date",
  "Employee Name",
  "Department",
  "Submission Status",
  "Question",
  "Answer",
];

export const SHEET_FILE_NAME = "DSR_Master_Database_2026";
export const MASTER_TAB = "All_DSR_Master";
