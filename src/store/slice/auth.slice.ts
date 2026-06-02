import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredential: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    setLogOut: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
    setHasVoted: (state) => {
      if (state.user) {
        state.user.hasVoted = true;
      }
    }
  }
});

export const { setCredential, setLogOut, setHasVoted } = authSlice.actions;
export default authSlice.reducer;