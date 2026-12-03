
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Pencil, Trash2, RotateCcw, X, Eye } from "lucide-react";
import toast from "react-hot-toast";

import {
  fetchAdminProducts,
  addAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  recoverAdminProduct,
} from "../../../redux/adminProductSlice";

import { formatPrice } from "../../../data/products";

const emptyForm = {
  name: "",
  price: "",
  category: "",
  categorySlug: "",
  image: "",
  description: "",
  stock: "",
  isBestSeller: false,
};

const PAGE_SIZE = 8;

export default function AdminProducts() {
  const dispatch = useDispatch();

  const { products, deletedProducts, loading, error } = useSelector(
    (state) => state.adminProducts
  );

  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("active");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const sourceProducts =
    activeTab === "deleted" ? deletedProducts : products;

  const filteredProducts = useMemo(() => {
    return sourceProducts.filter((product) =>
      product.name?.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [sourceProducts, debouncedSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setFormData({
      name: product.name || "",
      price: product.price ?? "",
      category: product.category || "",
      categorySlug: product.categorySlug || "",
      image: product.image || "",
      description: product.description || "",
      stock: product.stock ?? "",
      isBestSeller: Boolean(product.isBestSeller),
    });

    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.category.trim() ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const productData = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      currency: "AED",
    };

    try {
      if (editingId !== null) {
        await dispatch(
          updateAdminProduct({
            id: editingId,
            ...productData,
          })
        ).unwrap();

        toast.success("Product updated successfully");
      } else {
        await dispatch(addAdminProduct(productData)).unwrap();

        toast.success("Product added successfully");
        setPage(1);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
    } catch (error) {
      toast.error(error || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await dispatch(deleteAdminProduct(id)).unwrap();
      toast.success("Product moved to deleted products");
    } catch (error) {
      toast.error(error || "Unable to delete product");
    }
  };

  const handleRecover = async (id) => {
    try {
      await dispatch(recoverAdminProduct(id)).unwrap();
      toast.success("Product recovered successfully");
    } catch (error) {
      toast.error(error || "Unable to recover product");
    }
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif text-[#491225]">
            Product Management
          </h1>

          <p className="mt-2 text-sm text-[#8B7276]">
            Add, edit and manage your jewellery products.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-lg bg-[#491225] px-5 py-3 text-sm text-white hover:bg-[#350B19]"
        >
          <Plus size={17} />
          Add Product
        </button>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("active");
              setPage(1);
            }}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "active"
                ? "bg-[#491225] text-white"
                : "border border-[#D8C3C7] bg-[#FEF7F2] text-[#491225] hover:bg-[#F5E8D5]"
            }`}
          >
            Active Products ({products.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("deleted");
              setShowForm(false);
              setPage(1);
            }}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "deleted"
                ? "bg-[#491225] text-white"
                : "border border-[#D8C3C7] bg-[#FEF7F2] text-[#491225] hover:bg-[#F5E8D5]"
            }`}
          >
            Deleted Products ({deletedProducts.length})
          </button>
        </div>

        <input
          type="text"
          placeholder={
            activeTab === "deleted"
              ? "Search deleted products..."
              : "Search products..."
          }
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          className="w-full max-w-sm rounded-lg border border-[#D8C3C7] bg-[#FEF7F2] px-4 py-3 text-sm text-[#491225] outline-none focus:border-[#491225]"
        />
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#491225]">
              {editingId !== null ? "Edit Product" : "Add New Product"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[#491225]"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              ["name", "Product Name", "text"],
              ["price", "Price (AED)", "number"],
              ["category", "Category", "text"],
              ["categorySlug", "Category Slug", "text"],
              ["image", "Image Path", "text"],
              ["stock", "Stock Quantity", "number"],
            ].map(([name, label, type]) => (
              <label key={name} className="text-sm text-[#491225]">
                {label}

                <input
                  name={name}
                  type={type}
                  min={type === "number" ? "0" : undefined}
                  step={name === "price" ? "0.01" : undefined}
                  value={formData[name]}
                  onChange={handleChange}
                  required={["name", "price", "category", "stock"].includes(name)}
                  className="mt-2 w-full rounded-lg border border-[#D8C3C7] bg-white px-4 py-3 outline-none focus:border-[#491225]"
                />
              </label>
            ))}
          </div>

          <label className="mt-4 block text-sm text-[#491225]">
            Description

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="mt-2 w-full rounded-lg border border-[#D8C3C7] bg-white px-4 py-3 outline-none focus:border-[#491225]"
            />
          </label>

          <label className="mt-4 flex items-center gap-2 text-sm text-[#491225]">
            <input
              type="checkbox"
              name="isBestSeller"
              checked={formData.isBestSeller}
              onChange={handleChange}
            />
            Mark as Best Seller
          </label>

          <button
            type="submit"
            className="mt-5 rounded-lg bg-[#491225] px-6 py-3 text-sm text-white hover:bg-[#350B19]"
          >
            {editingId !== null ? "Update Product" : "Save Product"}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E9DED4] bg-[#FEF7F2]">
        {loading ? (
          <p className="p-8 text-center text-[#8B7276]">
            Loading products...
          </p>
        ) : error ? (
          <p className="p-8 text-center text-red-600">{error}</p>
        ) : currentProducts.length === 0 ? (
          <p className="p-8 text-center text-[#8B7276]">
            {activeTab === "deleted"
              ? "No deleted products found."
              : "No products found."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#491225] text-white">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {currentProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-[#E9DED4] text-[#491225]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg bg-[#F5E8D5] object-cover"
                          />
                        )}

                        <span className="font-medium">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">{product.category}</td>

                    <td className="px-5 py-4">
                      {formatPrice(Number(product.price || 0))}
                    </td>

                    <td className="px-5 py-4">{product.stock ?? 0}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setViewingProduct(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#491225] px-3 py-1.5 text-xs font-medium text-[#FEF7F2] transition hover:bg-[#350B19]"
                          aria-label={`View ${product.name} details`}
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                        {activeTab === "deleted" ? (
                          <button
                            type="button"
                            onClick={() => handleRecover(product.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-700 hover:text-white"
                            aria-label="Recover product"
                          >
                            <RotateCcw size={15} />
                            <span>Recover</span>
                          </button>
                        ) : (
                          <>
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="text-blue-700 hover:text-blue-900"
                            aria-label="Edit product"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:text-red-800"
                            aria-label="Delete product"
                          >
                            <Trash2 size={18} />
                          </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewingProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewingProduct(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FEF7F2] text-[#491225] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setViewingProduct(null)}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 rounded-full bg-[#FEF7F2]/90 p-2 transition hover:bg-[#EAD9D0]"
            >
              <X size={20} />
            </button>
            <header className="bg-[#491225] px-6 py-6 pr-16 text-[#FEF7F2] md:px-9 md:py-7">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8C3C7]">Product details</p>
              <h2 id="product-details-title" className="mt-2 font-serif text-3xl">{viewingProduct.name}</h2>
              <p className="mt-2 text-lg">{formatPrice(Number(viewingProduct.price || 0))}</p>
            </header>
            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
              <div className="flex min-h-64 items-center justify-center bg-[#F5E8D5] p-6 md:min-h-[420px]">
                {viewingProduct.image ? (
                  <img src={viewingProduct.image} alt={viewingProduct.name} className="max-h-[380px] w-full rounded-xl object-contain" />
                ) : (
                  <span className="text-sm text-[#8B7276]">No product image</span>
                )}
              </div>
              <div className="p-6 md:p-9">
                <dl className="mt-7 space-y-4 border-y border-[#491225]/10 py-5 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-[#8B7276]">Category</dt><dd className="text-right font-medium">{viewingProduct.category || "—"}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#8B7276]">Category slug</dt><dd className="text-right font-medium">{viewingProduct.categorySlug || "—"}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#8B7276]">Stock</dt><dd className="text-right font-medium">{viewingProduct.stock ?? 0}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#8B7276]">Best seller</dt><dd className="text-right font-medium">{viewingProduct.isBestSeller ? "Yes" : "No"}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#8B7276]">Product ID</dt><dd className="text-right font-medium">{viewingProduct.id}</dd></div>
                </dl>
                <div className="mt-5">
                  <h3 className="text-xs uppercase tracking-[0.2em] text-[#8B7276]">Description</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{viewingProduct.description || "No description added."}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#491225]">
        <p>
          Page {currentPage} of {totalPages}
        </p>

        <div className="flex gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            className="rounded-lg border border-[#491225] px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            className="rounded-lg border border-[#491225] px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
