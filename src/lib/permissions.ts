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

export type PermissionModule = (typeof permissionModules)[number]["key"];
export type PermissionAction = "view" | "add" | "edit" | "delete";
export type ModulePermissions = Record<PermissionAction, boolean>;
export type UserPermissions = Record<PermissionModule, ModulePermissions>;
export type ManagedUserPermission = { email: string; permissions: UserPermissions };

type PermissionConfig = { adminEmail: string; users: ManagedUserPermission[] };

const STORAGE_KEY = "samuh-user-permissions";
const actions: PermissionAction[] = ["view", "add", "edit", "delete"];

export function createEmptyPermissions(): UserPermissions {
  return Object.fromEntries(
    permissionModules.map(({ key }) => [key, Object.fromEntries(actions.map((action) => [action, false]))]),
  ) as UserPermissions;
}

function readConfig(): PermissionConfig {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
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
    // Ignore malformed local settings and use a clean default.
  }
  return { adminEmail: "", users: [] };
}

function writeConfig(config: PermissionConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function getRoleForEmail(email: string): "admin" | "member" {
  const normalizedEmail = email.trim().toLowerCase();
  const config = readConfig();
  if (!config.adminEmail && normalizedEmail) {
    config.adminEmail = normalizedEmail;
    writeConfig(config);
  }
  return config.adminEmail === normalizedEmail ? "admin" : "member";
}

export function getManagedUsers(): ManagedUserPermission[] {
  return readConfig().users;
}

export function saveManagedUsers(users: ManagedUserPermission[]) {
  const config = readConfig();
  writeConfig({ ...config, users });
}

export function canAccess(
  user: Record<string, unknown> | null,
  module: PermissionModule,
  action: PermissionAction = "view",
): boolean {
  if (!user) return false;
  const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
  const config = readConfig();
  if (email && config.adminEmail === email) return true;
  const assignedUser = config.users.find((entry) => entry.email.toLowerCase() === email);
  return assignedUser?.permissions[module]?.[action] ?? false;
}

export function isAdministrator(user: Record<string, unknown> | null): boolean {
  if (!user || typeof user.email !== "string") return false;
  const config = readConfig();
  return config.adminEmail === user.email.trim().toLowerCase();
}
