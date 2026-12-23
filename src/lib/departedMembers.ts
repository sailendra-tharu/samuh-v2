const DEPARTED_MEMBER_IDS_KEY = "samuh-departed-member-ids";

export function readDepartedMemberIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DEPARTED_MEMBER_IDS_KEY) ?? "[]");
    return Array.isArray(parsed) && parsed.every((id) => typeof id === "string") ? parsed : [];
  } catch {
    return [];
  }
}

export function writeDepartedMemberIds(ids: string[]) {
  localStorage.setItem(DEPARTED_MEMBER_IDS_KEY, JSON.stringify(ids));
}