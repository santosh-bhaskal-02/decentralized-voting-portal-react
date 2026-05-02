import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./slice/auth.slice";
import uiSlice from "./slice/ui.slice";

export const authStore = configureStore({
    reducer: {
        auth: authSlice,
        ui: uiSlice,
    },
});

export type RootState = ReturnType<typeof authStore.getState>;
export type AppDispatch = typeof authStore.dispatch;