
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:3000";

// Fetch all products
export const fetchAdminProducts = createAsyncThunk(
  "adminProducts/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/products`);

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add product
export const addAdminProduct = createAsyncThunk(
  "adminProducts/add",
  async (product, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          isDeleted: false,
          deletedAt: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add product");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update product
export const updateAdminProduct = createAsyncThunk(
  "adminProducts/update",
  async (product, { rejectWithValue }) => {
    try {
      const { id, ...changes } = product;

      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      if (!response.ok) {
        throw new Error("Failed to update product");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Soft-delete product (keep record for recovery)
export const deleteAdminProduct = createAsyncThunk(
  "adminProducts/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isDeleted: true,
          deletedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete product");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Recover soft-deleted product
export const recoverAdminProduct = createAsyncThunk(
  "adminProducts/recover",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isDeleted: false,
          deletedAt: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to recover product");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminProductSlice = createSlice({
  name: "adminProducts",

  initialState: {
    products: [],
    deletedProducts: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.filter(
          (product) => !product.isDeleted
        );
        state.deletedProducts = action.payload.filter(
          (product) => Boolean(product.isDeleted)
        );
      })

      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addAdminProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })

      .addCase(updateAdminProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(
          (product) =>
            String(product.id) === String(action.payload.id)
        );

        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })

      .addCase(deleteAdminProduct.fulfilled, (state, action) => {
        const deletedProduct = action.payload;

        state.products = state.products.filter(
          (product) =>
            String(product.id) !== String(deletedProduct.id)
        );

        const existsInDeleted = state.deletedProducts.some(
          (product) =>
            String(product.id) === String(deletedProduct.id)
        );

        if (!existsInDeleted) {
          state.deletedProducts.unshift(deletedProduct);
        }
      })

      .addCase(recoverAdminProduct.fulfilled, (state, action) => {
        const recoveredProduct = action.payload;

        state.deletedProducts = state.deletedProducts.filter(
          (product) =>
            String(product.id) !== String(recoveredProduct.id)
        );

        const existsInActive = state.products.some(
          (product) =>
            String(product.id) === String(recoveredProduct.id)
        );

        if (!existsInActive) {
          state.products.unshift(recoveredProduct);
        }
      });
  },
});

export default adminProductSlice.reducer;
