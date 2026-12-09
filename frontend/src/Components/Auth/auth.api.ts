import api from "../../lib/axios";

import type {
  AuthResponse,
  LoginCredentials,
  Profile,
  RegisterCredentials,
  RegisterResponse,
} from "./auth.types";

export const authApi = {
  async register(credentials: RegisterCredentials) {
    const { data } = await api.post<RegisterResponse>(
      "/auth/register",
      credentials,
    );

    return data.data.profile;
  },

  async login(credentials: LoginCredentials) {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials);

    return data.data;
  },

  async refresh() {
    const { data } = await api.post<AuthResponse>("/auth/refresh", {});

    return data.data;
  },

  async getProfile() {
    const { data } = await api.get<{
      success: boolean;
      message: string;
      data: { profile: Profile };
    }>("/auth/me");

    return data.data.profile;
  },

  async logout() {
    await api.post("/auth/logout");
  },
};
