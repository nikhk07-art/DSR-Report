export type SeedEmployee = {
  name: string;
  slug: string;
  department: string;
  designation: string;
  role: "employee" | "admin";
  pin: string;
};

export const EMPLOYEE_SEED: SeedEmployee[] = [
  {
    name: "Manoj Menon",
    slug: "manoj-menon",
    department: "sales",
    designation: "Sales",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Shradha Bayas",
    slug: "shradha-bayas",
    department: "admin",
    designation: "Admin",
    role: "admin",
    pin: "1234",
  },
  {
    name: "Shivraj Patil",
    slug: "shivraj-patil",
    department: "events",
    designation: "Event",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Siddheshwar Gomase",
    slug: "siddheshwar-gomase",
    department: "events",
    designation: "Event",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Arjun Gupta",
    slug: "arjun-gupta",
    department: "sales",
    designation: "Sales",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Rajit Dey",
    slug: "rajit-dey",
    department: "sales",
    designation: "Sales",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Siddharth Shende",
    slug: "siddharth-shende",
    department: "accounts",
    designation: "Accounts",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Saurabh Dhamne",
    slug: "saurabh-dhamne",
    department: "accounts",
    designation: "Accounts / Purchase",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Subhransu Mahadani",
    slug: "subhransu-mahadani",
    department: "creative",
    designation: "Creative",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Gayatri Patil",
    slug: "gayatri-patil",
    department: "creative",
    designation: "Creative",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Aditya Bangar",
    slug: "aditya-bangar",
    department: "operations",
    designation: "Operation",
    role: "employee",
    pin: "1234",
  },
  {
    name: "Management (Admin View)",
    slug: "management",
    department: "admin",
    designation: "Management / Master Admin",
    role: "admin",
    pin: "9999",
  },
];
