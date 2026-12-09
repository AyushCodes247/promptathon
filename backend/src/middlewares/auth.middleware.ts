import type { RequestHandler } from "express";

import { AppError, asyncHandler } from "@utils/general.util.js";
import { verifyAccessToken } from "@utils/auth.util.js";
import { verifyAccessSession, getProfile } from "@services/auth.service.js";

const auth: RequestHandler = asyncHandler(
  async (req, _res, next): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Unauthorized", 401);
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      throw new AppError("Unauthorized", 401);
    }

    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }

    const validSession = await verifyAccessSession(payload.publicId, token);

    if (!validSession) {
      throw new AppError("Session expired or revoked", 401);
    }

    const profile = await getProfile(payload.publicId);

    req.user = {
      publicId: String(profile.publicId),
      name: profile.name,
      email: profile.email,
      role: profile.role,
      verified: profile.verified,
      createdAt: new Date(profile.createdAt),
      updatedAt: new Date(profile.updatedAt),
    };

    next();
  },
);

export default auth;
