import { useMemo } from "react";

import { canAccess, type PermissionAction, type PermissionModule } from "@/lib/permissions";
import { useAuth } from "@/provider/useAuth";

export function usePagePermissions(module: PermissionModule) {
  const { user } = useAuth();
  return useMemo(
    () => ({
      canView: canAccess(user, module, "view"),
      canAdd: canAccess(user, module, "add"),
      canEdit: canAccess(user, module, "edit"),
      canDelete: canAccess(user, module, "delete"),
      can: (action: PermissionAction) => canAccess(user, module, action),
    }),
    [module, user],
  );
}
