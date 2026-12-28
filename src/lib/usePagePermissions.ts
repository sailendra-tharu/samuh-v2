import { useMemo } from "react";

export function usePagePermissions(_module?: unknown) {
  return useMemo(
    () => ({
      canView: true,
      canAdd: true,
      canEdit: true,
      canDelete: true,
      can: (_action?: unknown) => true,
    }),
    [],
  );
}
