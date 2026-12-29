import { randomUUID } from "node:crypto";
import { getSupabase, isUsingMemoryStore } from "../config/db.js";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

const memoryUsers = new Map<string, UserRecord>();

function fromRow(row: UserRow): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export function clearMemoryUsers() {
  memoryUsers.clear();
}

export async function userExistsByEmail(email: string): Promise<boolean> {
  if (isUsingMemoryStore()) {
    for (const user of memoryUsers.values()) {
      if (user.email === email) return true;
    }
    return false;
  }

  const { count, error } = await getSupabase()
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("email", email);

  if (error) throw new Error(error.message);
  return (count ?? 0) > 0;
}

export async function createUser(input: { name: string; email: string; passwordHash: string }): Promise<UserRecord> {
  if (isUsingMemoryStore()) {
    const now = new Date();
    const record: UserRecord = {
      id: randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    memoryUsers.set(record.id, record);
    return record;
  }

  const { data, error } = await getSupabase()
    .from("users")
    .insert({
      name: input.name,
      email: input.email,
      password_hash: input.passwordHash,
    })
    .select("*")
    .single<UserRow>();

  if (error) {
    if (error.code === "23505") {
      const dup = new Error("Duplicate email") as Error & { code?: string };
      dup.code = "23505";
      throw dup;
    }
    throw new Error(error.message);
  }
  return fromRow(data);
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  if (isUsingMemoryStore()) {
    for (const user of memoryUsers.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  const { data, error } = await getSupabase()
    .from("users")
    .select("*")
    .eq("email", email)
    .maybeSingle<UserRow>();

  if (error) throw new Error(error.message);
  return data ? fromRow(data) : null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (isUsingMemoryStore()) {
    return memoryUsers.get(id) ?? null;
  }

  const { data, error } = await getSupabase()
    .from("users")
    .select("*")
    .eq("id", id)
    .maybeSingle<UserRow>();

  if (error) throw new Error(error.message);
  return data ? fromRow(data) : null;
}

export function toPublicUser(user: UserRecord) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}
