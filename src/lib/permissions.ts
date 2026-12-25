
export const permissionModules = [
  { key: "dashboard", label: "Dashboard" },
  { key: "members", label: "Members" },
  { key: "savings", label: "Savings" },
  { key: "loans", label: "Loans" },
  { key: "investment", label: "Investment" },
  { key: "profit-loss", label: "Profit & Loss" },
  { key: "generate", label: "Generate reports" },
  { key: "account", label: "Account" },
] as const;

// Fixed administrator email
const ADMIN_EMAIL = "support.hamrosamuh@gmail.com";

export type PermissionModule =
  (typeof permissionModules)[number]["key"];

export type PermissionAction = "view" | "add" | "edit" | "delete";

export type ModulePermissions = Record<PermissionAction, boolean>;

export type UserPermissions = Record<PermissionModule, ModulePermissions>;

export type ManagedUserPermission = {
  email: string;
  permissions: UserPermissions;
};

type PermissionConfig = {
  adminEmail: string;
  users: ManagedUserPermission[];
};

const STORAGE_KEY = "samuh-user-permissions";

const actions: PermissionAction[] = [
  "view",
  "add",
  "edit",
  "delete",
];

// Normalize email
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Create empty permissions for all modules
export function createEmptyPermissions(): UserPermissions {
  return Object.fromEntries(
    permissionModules.map(({ key }) => [
      key,
      Object.fromEntries(
        actions.map((action) => [action, false])
      ),
    ])
  ) as UserPermissions;
}

// Read permission configuration
function readConfig(): PermissionConfig {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null"
    );

    if (
      parsed &&
      typeof parsed === "object" &&
      "adminEmail" in parsed &&
      typeof parsed.adminEmail === "string" &&
      "users" in parsed &&
      Array.isArray(parsed.users)
    ) {
      return parsed as PermissionConfig;
    }
  } catch {
    // Ignore malformed local settings
  }

  return {
    adminEmail: ADMIN_EMAIL,
    users: [],
  };
}

// Save permission configuration
function writeConfig(config: PermissionConfig): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(config)
  );
}

// Get user role
export function getRoleForEmail(
  email: string
): "admin" | "member" {
  return normalizeEmail(email) === normalizeEmail(ADMIN_EMAIL)
    ? "admin"
    : "member";
}

// Get all managed users
export function getManagedUsers(): ManagedUserPermission[] {
  return readConfig().users;
}

// Save managed users
export function saveManagedUsers(
  users: ManagedUserPermission[]
): void {
  const config = readConfig();

  writeConfig({
    ...config,
    adminEmail: ADMIN_EMAIL,
    users: users.filter(
      (user) =>
        normalizeEmail(user.email) !== normalizeEmail(ADMIN_EMAIL)
    ),
  });
}

// Check module and action permission
export function canAccess(
  user: Record<string, unknown> | null,
  module: PermissionModule,
  action: PermissionAction = "view"
): boolean {
  if (!user || typeof user.email !== "string") {
    return false;
  }

  const email = normalizeEmail(user.email);

  // Admin has full access to everything
  if (email === normalizeEmail(ADMIN_EMAIL)) {
    return true;
  }

  const config = readConfig();

  const assignedUser = config.users.find(
    (entry) => normalizeEmail(entry.email) === email
  );

  return assignedUser?.permissions?.[module]?.[action] ?? false;
}

// Check whether user is administrator
export function isAdministrator(
  user: Record<string, unknown> | null
): boolean {
  if (!user || typeof user.email !== "string") {
    return false;
  }

  return normalizeEmail(user.email) === normalizeEmail(ADMIN_EMAIL);
}
