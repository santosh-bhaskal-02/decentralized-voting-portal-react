import { createSlice } from "@reduxjs/toolkit";

const getSavedUser = () => {
  const voterCardNumber = localStorage.getItem('voterCardNumber');
  if (!voterCardNumber) return null;
  return {
    voterId: localStorage.getItem('voterId'),
    voterCardNumber,
    name: localStorage.getItem('name') || '',
    email: localStorage.getItem('email') || '',
    constituency: localStorage.getItem('constituency') || '',
    pollingBooth: localStorage.getItem('pollingBooth') || '',
    role: localStorage.getItem('role') || 'Voter',
    hasVoted: localStorage.getItem('hasVoted') === 'true',
  };
};

const initialState = {
  user: getSavedUser(),
  isAuthenticated: !!localStorage.getItem('voterCardNumber'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredential: (state, action) => {
      const user = action.payload;
      state.user = user;
      state.isAuthenticated = true;
      
      localStorage.setItem('voterId', String(user.voterId || ''));
      localStorage.setItem('voterCardNumber', user.voterCardNumber || '');
      localStorage.setItem('name', user.name || '');
      localStorage.setItem('email', user.email || '');
      localStorage.setItem('constituency', user.constituency || '');
      localStorage.setItem('pollingBooth', user.pollingBooth || '');
      localStorage.setItem('role', user.role || 'Voter');
      localStorage.setItem('hasVoted', String(user.hasVoted ?? false));
      // Set dummy token for components expecting it
      localStorage.setItem('token', 'auth-token');
    },

    setLogOut: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.clear();
    }
  }
});

export const { setCredential, setLogOut } = authSlice.actions;
export default authSlice.reducer;