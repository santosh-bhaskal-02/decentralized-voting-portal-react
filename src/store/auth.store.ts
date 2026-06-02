import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import { combineReducers } from "redux";

import authSlice from "./slice/auth.slice";
import uiSlice from "./slice/ui.slice";

const createWebStorage = () => {
  if (typeof window === "undefined") {
    return {
      getItem: async (_key: string) => null,
      setItem: async (_key: string, value: string) => value,
      removeItem: async (_key: string) => undefined,
    };
  }

  return {
    getItem: async (key: string) => window.localStorage.getItem(key),
    setItem: async (key: string, value: string) => {
      window.localStorage.setItem(key, value);
      return value;
    },
    removeItem: async (key: string) => {
      window.localStorage.removeItem(key);
    },
  };
};

const persistConfig = {
  key: "root",
  storage: createWebStorage(),
  whitelist: ["auth"],
};

const rootReducer = combineReducers({
  auth: authSlice,
  ui: uiSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const authStore = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE", "persist/REGISTER"],
      },
    }),
});

export const persistor = persistStore(authStore);

export type RootState = ReturnType<typeof authStore.getState>;
export type AppDispatch = typeof authStore.dispatch;
