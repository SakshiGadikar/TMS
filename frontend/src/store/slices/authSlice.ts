import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import API from '../../api';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  employee?: {
    id: string;
    department: string;
    designation: string;
  } | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Helper: retrieve token from localStorage first (Remember Me), then sessionStorage
const getStoredToken = (): string | null => {
  return localStorage.getItem('etms_token') || sessionStorage.getItem('etms_token');
};

const getStoredUser = (): User | null => {
  const raw = localStorage.getItem('etms_user') || sessionStorage.getItem('etms_user');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return null;
};

const token = getStoredToken();
const savedUser = getStoredUser();

const initialState: AuthState = {
  user: savedUser,
  token: token || null,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: any, { rejectWithValue }) => {
    try {
      const response = await API.post('/auth/register', userData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string; rememberMe: boolean }, { rejectWithValue }) => {
    try {
      const response = await API.post('/auth/login', credentials);
      return { ...response.data, rememberMe: credentials.rememberMe };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get('/auth/me');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user');
    }
  }
);

/** Clear auth data from both storages */
const clearAllAuthStorage = () => {
  localStorage.removeItem('etms_token');
  localStorage.removeItem('etms_user');
  sessionStorage.removeItem('etms_token');
  sessionStorage.removeItem('etms_user');
};

/** Persist auth data to the appropriate storage based on Remember Me */
const persistAuth = (token: string, user: User, rememberMe: boolean) => {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem('etms_token', token);
  storage.setItem('etms_user', JSON.stringify(user));
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      clearAllAuthStorage();
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Register — always persist to localStorage (auto-login after register)
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        clearAllAuthStorage();
        persistAuth(action.payload.token, action.payload.user, true);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Login — persist based on rememberMe flag
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        clearAllAuthStorage();
        persistAuth(action.payload.token, action.payload.user, action.payload.rememberMe);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch Me — persist to whichever storage already has the token
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.user = action.payload.user;
        // Update user data in whichever storage has the token
        const isInLocalStorage = !!localStorage.getItem('etms_token');
        const storage = isInLocalStorage ? localStorage : sessionStorage;
        storage.setItem('etms_user', JSON.stringify(action.payload.user));
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        clearAllAuthStorage();
      });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
