
import { createSlice } from "@reduxjs/toolkit";

// Remove legacy browser copies; account and shopping data live in db.json.
try {
  if (typeof localStorage !== "undefined") {
    const legacyKeys = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      const normalizedKey = key?.toLowerCase() || "";
      if (
        normalizedKey === "velune-user" ||
        normalizedKey.includes("cart") ||
        normalizedKey.includes("wishlist")
      ) {
        legacyKeys.push(key);
      }
    }
    legacyKeys.forEach((key) => localStorage.removeItem(key));
  }
} catch {
  // Storage may be unavailable in restricted browser contexts.
}

const initialState = {
  user: null,
  isLoggedIn: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const user = {
        ...action.payload,
        role: action.payload.role || "customer",
      };

      state.user = user;
      state.isLoggedIn = true;
    },

    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;
    },

    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
  },
});

export const { login, logout, updateUser } = authSlice.actions;

export default authSlice.reducer;
