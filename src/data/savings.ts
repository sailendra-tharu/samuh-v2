export type Saving = {
  id: string;
  member: string;
  group: string;
  newMember: boolean;
  date: string;
  description: string;
  fine: number;
  finePaid: number;
  payment: number;
  interest: number;
  _historyBatch?: string;
};

export const savings: Saving[] = [
  { id: "SAV-001", member: "Aarav Sharma", group: "Everest Group", newMember: true, date: "2025-11-12", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-002", member: "Sita Karki", group: "Himalaya Group", newMember: false, date: "2025-11-03", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-003", member: "Rohan Thapa", group: "Everest Group", newMember: false, date: "2025-10-18", description: "Late monthly contribution", fine: 250, finePaid: 250, payment: 0, interest: 0 },
  { id: "SAV-004", member: "Nisha Gurung", group: "Annapurna Group", newMember: true, date: "2025-11-07", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-005", member: "Bibek Rai", group: "Himalaya Group", newMember: false, date: "2025-11-21", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-006", member: "Anita Basnet", group: "Annapurna Group", newMember: false, date: "2025-11-14", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-007", member: "Suman Adhikari", group: "Everest Group", newMember: false, date: "2025-10-02", description: "Missed contribution fine", fine: 300, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-008", member: "Puja Tamang", group: "Himalaya Group", newMember: true, date: "2025-11-19", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-009", member: "Kiran Shrestha", group: "Annapurna Group", newMember: false, date: "2025-11-11", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-010", member: "Mina Lama", group: "Everest Group", newMember: false, date: "2025-11-05", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
  { id: "SAV-011", member: "Deepak Bhandari", group: "Himalaya Group", newMember: false, date: "2025-10-23", description: "Late monthly contribution", fine: 200, finePaid: 100, payment: 0, interest: 25 },
  { id: "SAV-012", member: "Rita KC", group: "Annapurna Group", newMember: true, date: "2025-11-09", description: "Monthly savings contribution", fine: 0, finePaid: 0, payment: 0, interest: 0 },
];
