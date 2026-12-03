
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:3000";

// ======================================
// FETCH ALL USERS
// ======================================

export const fetchAdminUsers = createAsyncThunk(
  "adminUsers/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/users`);

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ======================================
// BLOCK / UNBLOCK USER
// ======================================

export const toggleUserBlock = createAsyncThunk(
  "adminUsers/toggleBlock",
  async (user, { rejectWithValue }) => {
    try {
      if (user.role === "admin") {
        throw new Error("Admin accounts cannot be blocked");
      }

      const response = await fetch(
        `${API_URL}/users/${user.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isBlocked: !user.isBlocked,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update user status");
      }

      const updatedUser = await response.json();

      return updatedUser;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteAdminUser = createAsyncThunk(
  "adminUsers/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete user");
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ======================================
// ADMIN USER SLICE
// ======================================

const adminUserSlice = createSlice({
  name: "adminUsers",

  initialState: {
    users: [],
    loading: false,
    updating: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // FETCH USERS
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })

      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // BLOCK / UNBLOCK PENDING
      .addCase(toggleUserBlock.pending, (state) => {
        state.updating = true;
        state.error = null;
      })

      // BLOCK / UNBLOCK SUCCESS
      .addCase(toggleUserBlock.fulfilled, (state, action) => {
        state.updating = false;

        const index = state.users.findIndex(
          (user) =>
            String(user.id) === String(action.payload.id)
        );

        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })

      // BLOCK / UNBLOCK ERROR
      .addCase(toggleUserBlock.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      })

      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.users = state.users.filter(
          (user) => String(user.id) !== String(action.payload)
        );
      });
  },
});

export default adminUserSlice.reducer;
