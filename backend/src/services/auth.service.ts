import { eq } from "drizzle-orm";

import db from "@/index.js";
import { profiles } from "@schemas/profiles.schema";
import redis from "@configs/redis.config.js";

import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@utils/auth.util.js";

import { AppError } from "@utils/general.util.js";

import type { RegisterInput, LoginInput } from "@validators/auth.validator.js";

const ACCESS_TTL = 20 * 60;
const REFRESH_TTL = 7 * 24 * 60 * 60;
const PROFILE_CACHE_TTL = 5 * 60;

const accessSessionKey = (publicId: string) => `auth:access:${publicId}`;

const refreshSessionKey = (publicId: string) => `auth:refresh:${publicId}`;

const profileCacheKey = (publicId: string) => `profile:${publicId}`;

const getPublicProfile = (profile: typeof profiles.$inferSelect) => ({
  publicId: profile.id,
  name: profile.name,
  email: profile.email,
  role: profile.role,
  verified: profile.verified,
  createdAt: profile.createdAt,
  updatedAt: profile.updatedAt,
});

type PublicProfile = ReturnType<typeof getPublicProfile>;

const isPublicProfile = (value: unknown): value is PublicProfile => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const profile = value as Record<string, unknown>;

  return (
    typeof profile["publicId"] === "string" &&
    typeof profile["name"] === "string" &&
    typeof profile["email"] === "string" &&
    ["elderly", "caregiver", "volunteer"].includes(profile["role"] as string) &&
    typeof profile["verified"] === "boolean" &&
    typeof profile["createdAt"] === "string" &&
    typeof profile["updatedAt"] === "string"
  );
};

const cacheProfile = async (
  publicId: string,
  profile: ReturnType<typeof getPublicProfile>,
): Promise<void> => {
  await redis.set(
    profileCacheKey(publicId),
    JSON.stringify(profile),
    "EX",
    PROFILE_CACHE_TTL,
  );
};

export const register = async (input: RegisterInput) => {
  const existingProfile = await db.query.profiles.findFirst({
    where: eq(profiles.email, input.email),
    columns: {
      id: true,
    },
  });

  if (existingProfile) {
    throw new AppError("Email is already registered", 409);
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const [profile] = await db
      .insert(profiles)
      .values({
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        verified: false,
      })
      .returning();

    if (!profile) {
      throw new AppError("Unable to create profile", 500);
    }

    return getPublicProfile(profile);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Email is already registered", 409);
    }

    throw error;
  }
};

export const login = async (input: LoginInput) => {
  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.email, input.email),
  });

  if (!profile) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordValid = await verifyPassword(
    profile.passwordHash,
    input.password,
  );

  if (!passwordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const publicId = profile.id;

  const accessToken = generateAccessToken({ publicId });
  const refreshToken = generateRefreshToken({ publicId });

  await redis
    .multi()
    .set(accessSessionKey(publicId), accessToken, "EX", ACCESS_TTL)
    .set(refreshSessionKey(publicId), refreshToken, "EX", REFRESH_TTL)
    .exec();

  const publicProfile = getPublicProfile(profile);

  await cacheProfile(publicId, publicProfile);

  return {
    profile: publicProfile,
    accessToken,
    refreshToken,
  };
};

export const refreshSession = async (token: string) => {
  let payload;

  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new AppError("Invalid refresh token", 401);
  }

  const storedToken = await redis.get(refreshSessionKey(payload.publicId));

  if (!storedToken || storedToken !== token) {
    throw new AppError("Refresh session expired or revoked", 401);
  }

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.id, payload.publicId),
  });

  if (!profile) {
    throw new AppError("Profile no longer exists", 401);
  }

  const accessToken = generateAccessToken({
    publicId: profile.id,
  });

  const refreshToken = generateRefreshToken({
    publicId: profile.id,
  });

  await redis
    .multi()
    .set(accessSessionKey(profile.id), accessToken, "EX", ACCESS_TTL)
    .set(refreshSessionKey(profile.id), refreshToken, "EX", REFRESH_TTL)
    .exec();

  await cacheProfile(profile.id, getPublicProfile(profile));

  return {
    profile: getPublicProfile(profile),
    accessToken,
    refreshToken,
  };
};

export const getProfile = async (publicId: string): Promise<PublicProfile> => {
  const cached = await redis.get(profileCacheKey(publicId));

  if (cached) {
    try {
      const parsed: unknown = JSON.parse(cached);

      if (isPublicProfile(parsed) && parsed.publicId === publicId) {
        return parsed;
      }
    } catch {
      // Invalid cache: retrieve the profile from PostgreSQL.
    }
  }

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.id, publicId),
  });

  if (!profile) {
    throw new AppError("Profile not found", 404);
  }

  const publicProfile = getPublicProfile(profile);

  await cacheProfile(publicId, publicProfile);

  return publicProfile;
};

export const verifyAccessSession = async (
  publicId: string,
  token: string,
): Promise<boolean> => {
  const storedToken = await redis.get(accessSessionKey(publicId));

  return storedToken !== null && storedToken === token;
};

export const logout = async (publicId: string): Promise<void> => {
  await redis
    .multi()
    .del(accessSessionKey(publicId))
    .del(refreshSessionKey(publicId))
    .exec();
};
