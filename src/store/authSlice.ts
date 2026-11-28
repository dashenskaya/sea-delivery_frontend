import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  user: { id: number; login: string } | null;
  loading: boolean;
  error: string | null;
}
// JWT остаётся в localStorage, но интерфейс после F5 всегда гостевой.
const initialState: AuthState = { user: null, loading: false, error: null };
const authSlice = createSlice({
  name: 'auth', initialState,
  reducers: {
    authStarted(state) { state.loading = true; state.error = null; },
    authSucceeded(state, action: PayloadAction<NonNullable<AuthState['user']>>) {
      state.user = action.payload; state.loading = false; state.error = null;
    },
    authFailed(state, action: PayloadAction<string>) { state.loading = false; state.error = action.payload; },
    loggedOut: () => initialState,
  },
});
export const { authStarted, authSucceeded, authFailed, loggedOut } = authSlice.actions;
export default authSlice.reducer;
