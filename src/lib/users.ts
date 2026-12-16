/** Seeded demo accounts (mocked auth). Created on demand, so no manual seed step is needed. */
export const SEED_USERS = [
  { id: "u_alice", email: "alice@ajaia.test", name: "Alice Owner" },
  { id: "u_bob", email: "bob@ajaia.test", name: "Bob Collaborator" },
  { id: "u_carol", email: "carol@ajaia.test", name: "Carol Viewer" },
] as const;
