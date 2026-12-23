import { useState } from "react";
import { Plus, Save, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/use-toast";
import { useAuth } from "@/provider/useAuth";
import {
  createEmptyPermissions,
  getManagedUsers,
  getRoleForEmail,
  permissionModules,
  saveManagedUsers,
  type ManagedUserPermission,
  type PermissionAction,
} from "@/lib/permissions";

const actions: { key: PermissionAction; label: string }[] = [
  { key: "view", label: "View" },
  { key: "add", label: "Add" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
];

function AccountSettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const adminEmail = typeof user?.email === "string" ? user.email : "";
  const isAdmin = getRoleForEmail(adminEmail) === "admin";
  const [managedUsers, setManagedUsers] = useState<ManagedUserPermission[]>(getManagedUsers);
  const [newEmail, setNewEmail] = useState("");

  const addUser = () => {
    const email = newEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      showToast("Enter a valid user email.");
      return;
    }
    if (email === adminEmail.toLowerCase() || managedUsers.some((entry) => entry.email === email)) {
      showToast("This email already has an account or permissions.");
      return;
    }
    setManagedUsers((current) => [...current, { email, permissions: createEmptyPermissions() }]);
    setNewEmail("");
  };

  const updatePermission = (
    email: string,
    module: (typeof permissionModules)[number]["key"],
    action: PermissionAction,
    enabled: boolean,
  ) => {
    setManagedUsers((current) =>
      current.map((entry) => {
        if (entry.email !== email) return entry;
        const permissions = { ...entry.permissions };
        permissions[module] = { ...permissions[module], [action]: enabled };
        if (action !== "view" && enabled) permissions[module].view = true;
        if (action === "view" && !enabled) {
          permissions[module] = { view: false, add: false, edit: false, delete: false };
        }
        return { ...entry, permissions };
      }),
    );
  };

  const savePermissions = () => {
    saveManagedUsers(managedUsers);
    showToast("User permissions saved.");
  };

  const removeUser = (email: string) => {
    setManagedUsers((current) => current.filter((entry) => entry.email !== email));
  };

  return (
    <section className="mx-auto w-full space-y-6 text-left" aria-label="Account settings">
      {!isAdmin ? (
        <Card>
          <CardContent className="flex items-start gap-3 p-5">
            <ShieldCheck className="mt-0.5 size-5 text-amber-600" aria-hidden="true" />
            <Text className="text-sm text-slate-600">Only the administrator can manage user permissions.</Text>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Member user permissions</CardTitle>
            <CardDescription>Add a user by email, then allow the pages and actions they can access.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="email"
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                placeholder="member@example.com"
                aria-label="Member user email"
                className="sm:max-w-sm"
              />
              <Button type="button" onClick={addUser} className="gap-2 !bg-emerald-600 text-white hover:!bg-emerald-700">
                <Plus size={16} aria-hidden="true" /> Add user
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Page</th>
                    {actions.map((action) => <th key={action.key} className="px-3 py-3 text-center">{action.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {managedUsers.map((entry) => (
                    <UserPermissionRows
                      key={entry.email}
                      entry={entry}
                      onChange={updatePermission}
                      onRemove={() => removeUser(entry.email)}
                    />
                  ))}
                  {managedUsers.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No member users yet. Add a user email to configure access.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <Button type="button" onClick={savePermissions} className="gap-2 !bg-emerald-600 text-white hover:!bg-emerald-700">
                <Save size={16} aria-hidden="true" /> Save permissions
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function UserPermissionRows({
  entry,
  onChange,
  onRemove,
}: {
  entry: ManagedUserPermission;
  onChange: (
    email: string,
    module: (typeof permissionModules)[number]["key"],
    action: PermissionAction,
    enabled: boolean,
  ) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <tr className="border-t border-slate-200 bg-white">
        <td colSpan={5} className="px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-slate-800">{entry.email}</span>
            <Button type="button" variant="ghost" onClick={onRemove} aria-label={`Remove ${entry.email}`} className="size-8 p-0 text-red-600 hover:bg-red-50">
              <Trash2 size={16} aria-hidden="true" />
            </Button>
          </div>
        </td>
      </tr>
      {permissionModules.map(({ key, label }) => (
        <tr key={`${entry.email}-${key}`} className="border-t border-slate-100 bg-white">
          <td className="px-4 py-3 text-slate-700">{label}</td>
          {actions.map(({ key: action, label: actionLabel }) => (
            <td key={action} className="px-3 py-3 text-center">
              <input
                type="checkbox"
                checked={entry.permissions[key]?.[action] ?? false}
                onChange={(event) => onChange(entry.email, key, action, event.target.checked)}
                aria-label={`${actionLabel} ${label} for ${entry.email}`}
                className="size-4 accent-emerald-600"
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default AccountSettingsPage;
