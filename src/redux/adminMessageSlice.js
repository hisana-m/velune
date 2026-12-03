import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:3000";

export const fetchAdminMessages = createAsyncThunk(
  "adminMessages/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/messages`);

      if (!response.ok) {
        throw new Error("Failed to fetch messages");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateAdminMessageStatus = createAsyncThunk(
  "adminMessages/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update message status");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteAdminMessage = createAsyncThunk(
  "adminMessages/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/messages/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete message");
      }

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminMessageSlice = createSlice({
  name: "adminMessages",

  initialState: {
    messages: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAdminMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })

      .addCase(fetchAdminMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(updateAdminMessageStatus.fulfilled, (state, action) => {
        const index = state.messages.findIndex(
          (message) => String(message.id) === String(action.payload.id)
        );

        if (index !== -1) {
          state.messages[index] = action.payload;
        }
      })

      .addCase(deleteAdminMessage.fulfilled, (state, action) => {
        state.messages = state.messages.filter(
          (message) => String(message.id) !== String(action.payload)
        );
      });
  },
});

export default adminMessageSlice.reducer;
