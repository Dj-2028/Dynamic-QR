import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { createUser, findUserByEmail, findUserById, toPublicUser, userExistsByEmail } from "../models/User.js";
import { clearAuthCookie, setAuthCookie, signToken } from "../middleware/auth.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/response.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";

const BCRYPT_ROUNDS = 12;
// Used to keep login timing similar whether or not the email exists.
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.Qh5yYb1Zr7yF6hJqvJ0p4Q2e6e7K";

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);

  const exists = await userExistsByEmail(input.email);
  if (exists) throw AppError.conflict("An account with this email already exists.");

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await createUser({ name: input.name, email: input.email, passwordHash });

  const token = signToken(user.id);
  setAuthCookie(res, token);
  return sendSuccess(res, { user: toPublicUser(user), token }, "Account created successfully", 201);
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);

  const user = await findUserByEmail(input.email);
  const valid = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw AppError.unauthorized("Incorrect email or password.");

  const token = signToken(user.id);
  setAuthCookie(res, token);
  return sendSuccess(res, { user: toPublicUser(user), token }, "Logged in successfully");
}

export async function logout(_req: Request, res: Response) {
  clearAuthCookie(res);
  return sendSuccess(res, null, "Logged out");
}

export async function me(req: Request, res: Response) {
  const user = await findUserById(req.user!.id);
  if (!user) throw AppError.unauthorized("Your session has expired. Please log in again.");
  return sendSuccess(res, { user: toPublicUser(user) });
}
