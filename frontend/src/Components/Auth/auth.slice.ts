import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

import { authApi } from "./auth.api";
import { setAccessToken } from "../../lib/axios";

import type {
  AuthState,
  LoginCredentials,
  Profile,
  RegisterCredentials,
} from "./auth.types";

const initialState: AuthState = {
  profile: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false,
  isLoading: false,
  error: null,
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message || error.message || "Something went wrong."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
};

// Register
export const registerUser = createAsyncThunk<
  Profile,
  RegisterCredentials,
  { rejectValue: string }
>("auth/register", async (credentials, { rejectWithValue }) => {
  try {
    return await authApi.register(credentials);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Login
export const loginUser = createAsyncThunk<
  { profile: Profile; accessToken: string },
  LoginCredentials,
  { rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const result = await authApi.login(credentials);

    setAccessToken(result.accessToken);

    return result;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Restore session
export const restoreSession = createAsyncThunk<
  { profile: Profile; accessToken: string },
  void,
  { rejectValue: string }
>("auth/restoreSession", async (_, { rejectWithValue }) => {
  try {
    const result = await authApi.refresh();

    setAccessToken(result.accessToken);

    return result;
  } catch (error) {
    setAccessToken(null);

    return rejectWithValue(getErrorMessage(error));
  }
});

// Fetch profile
export const fetchProfile = createAsyncThunk<
  Profile,
  void,
  { rejectValue: string }
>("auth/profile", async (_, { rejectWithValue }) => {
  try {
    return await authApi.getProfile();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Logout
export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authApi.logout();
      setAccessToken(null);
    } catch (error) {
      setAccessToken(null);

      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    clearSession: (state) => {
      state.profile = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.isInitialized = true;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Registration
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Registration failed.";
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload.profile;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Login failed.";
      })

      // Session restoration
      .addCase(restoreSession.pending, (state) => {
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.profile = action.payload.profile;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isInitialized = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.profile = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
      })

      // Profile
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.error = action.payload || "Unable to retrieve profile.";
      })

      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.profile = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.profile = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isInitialized = true;
        state.error = action.payload || "Logout failed.";
      });
  },
});

export const { clearAuthError, clearSession } = authSlice.actions;

export default authSlice.reducer;
