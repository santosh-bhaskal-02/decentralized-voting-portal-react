import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  isLoading: boolean;
  requestCount: number;
}

const initialState: UiState = {
  isLoading: false,
  requestCount: 0,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      if (action.payload) {
        state.requestCount++;
        state.isLoading = true;
      } else {
        state.requestCount = Math.max(0, state.requestCount - 1);
        state.isLoading = state.requestCount > 0;
      }
    },
  },
});

export const { setLoading } = uiSlice.actions;
export default uiSlice.reducer;
