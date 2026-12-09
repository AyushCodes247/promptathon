import type { Request, Response, RequestHandler } from "express";

import { asyncHandler, AppError } from "@utils/general.util.js";

import {
  register,
  login,
  refreshSession,
  getProfile,
  logout,
} from "@services/auth.service.js";

import type { RegisterInput, LoginInput } from "@validators/auth.validator.js";

const REFRESH_COOKIE = "refreshToken";

const refreshCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none" as const,
  path: "/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const clearRefreshCookie = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/auth",
  });
};

export const registerController: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const input = req.body as RegisterInput;

    const profile = await register(input);

    res.status(201).json({
      success: true,
      message: "Profile registered successfully",
      data: { profile },
    });
  },
);

export const loginController: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const input = req.body as LoginInput;

    const result = await login(input);

    res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        profile: result.profile,
        accessToken: result.accessToken,
      },
    });
  },
);

export const refreshController: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;

    if (!token) {
      throw new AppError("Refresh token is required", 401);
    }

    const result = await refreshSession(token);

    res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions);

    res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
      data: {
        profile: result.profile,
        accessToken: result.accessToken,
      },
    });
  },
);

export const meController: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const profile = await getProfile(req.user.publicId);

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: { profile },
    });
  },
);

export const logoutController: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    await logout(req.user.publicId);

    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  },
);
