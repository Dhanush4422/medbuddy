import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import apiClient from '@/lib/api-client';
import type { AuthState, LoginCredentials, SignupCredentials, AuthResponse, User } from '@/types';

// ─── Async Thunks ─────────────────────────────────────────────────────────

export const loginUser = createAsyncThunk<
  AuthResponse,
  LoginCredentials,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Login failed');
  }
});

export const signupUser = createAsyncThunk<
  AuthResponse,
  SignupCredentials,
  { rejectValue: string }
>('auth/signup', async (credentials, { rejectWithValue }) => {
  try {
    const payload = {
      ...credentials,
      caretaker_email: credentials.caretaker_email || null,
    };
    const { data } = await apiClient.post<AuthResponse>('/auth/signup', payload);
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Signup failed');
  }
});

export const fetchCurrentUser = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch user');
  }
});

// ─── Initial State ────────────────────────────────────────────────────────

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

// ─── Slice ────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthResponse>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      if (typeof window !== 'undefined') {
        localStorage.setItem('mb_token', action.payload.token);
        localStorage.setItem('mb_user', JSON.stringify(action.payload.user));
      }
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mb_token');
        localStorage.removeItem('mb_user');
      }
    },
    hydrateFromStorage(state) {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('mb_token');
        const userStr = localStorage.getItem('mb_user');
        if (token && userStr) {
          state.token = token;
          try {
            state.user = JSON.parse(userStr) as User;
          } catch {
            state.user = null;
          }
        }
      }
      state.isLoading = false;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        if (typeof window !== 'undefined') {
          localStorage.setItem('mb_token', action.payload.token);
          localStorage.setItem('mb_user', JSON.stringify(action.payload.user));
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Login failed';
      });

    // Signup
    builder
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        if (typeof window !== 'undefined') {
          localStorage.setItem('mb_token', action.payload.token);
          localStorage.setItem('mb_user', JSON.stringify(action.payload.user));
        }
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Signup failed';
      });

    // Me
    builder
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('mb_token');
          localStorage.removeItem('mb_user');
        }
      });
  },
});

export const { setCredentials, logout, hydrateFromStorage, clearError } = authSlice.actions;
export default authSlice.reducer;
