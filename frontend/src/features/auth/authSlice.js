import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  tokens: null,
  status: 'idle',
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, tokens } = action.payload;
      state.user = user;
      state.tokens = tokens;

      // Store refresh token in localStorage
      if (tokens?.refreshToken) {
        localStorage.setItem('refreshToken', tokens.refreshToken);
      }
    },
    setTokens: (state, action) => {
      state.tokens = action.payload;
      if (action.payload?.refreshToken) {
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      }
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
    clearAuth: (state) => {
      state.user = null;
      state.tokens = null;
      state.status = 'idle';
      state.error = null;
      localStorage.removeItem('refreshToken');
    }
  }
});

export const { setCredentials, setTokens, updateUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
