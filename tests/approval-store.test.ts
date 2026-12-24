import { describe, expect, it, vi } from "vitest";

const update = vi.fn();
const doc = (id: string, data: Record<string, unknown>) => ({
  id,
  data: () => data,
  ref: { update: () => update(id) },
});
const docs = [
  doc("school", { email: "a@zaqsa.com", status: "pending" }),
  doc("restaurant", { email: "a@zaqsa.com", status: "approved", codeHash: "x", product: "restaurant" }),
];

vi.mock("firebase-admin/app", () => ({ cert: vi.fn(), getApps: () => [{}], initializeApp: vi.fn() }));
vi.mock("firebase-admin/firestore", () => ({
  FieldValue: { serverTimestamp: () => null },
  Timestamp: class {},
  getFirestore: () => ({ collection: () => ({ where: () => ({ get: async () => ({ docs }) }) }) }),
}));

import { firestoreStore } from "@/server/approval-store";

describe("requests of other products", () => {
  it("are never picked up", async () => {
    expect((await firestoreStore().recent("a@zaqsa.com")).map((r) => r.id)).toEqual(["school"]);
  });

  it("are never superseded", async () => {
    await firestoreStore().supersede("a@zaqsa.com");
    expect(update.mock.calls).toEqual([["school"]]);
  });
});
