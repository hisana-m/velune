
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Eye, Search, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

import {
  fetchAdminOrders,
  deleteAdminOrder,
  updateAdminOrderStatus,
} from "../../../redux/adminOrderSlice";

import { formatPrice } from "../../../data/products";

const orderStatuses = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrders() {
  const dispatch = useDispatch();

  const { orders, loading, error } = useSelector(
    (state) => state.adminOrders
  );

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAdminOrders());
  }, [dispatch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 1000);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const handleStatusChange = async (id, status) => {
    try {
      await dispatch(
        updateAdminOrderStatus({ id, status })
      ).unwrap();

      toast.success("Order status updated successfully");

      if (
        selectedOrder &&
        String(selectedOrder.id) === String(id)
      ) {
        setSelectedOrder((previous) => ({
          ...previous,
          status,
        }));
      }
    } catch (error) {
      toast.error(error || "Unable to update order status");
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Delete order #${order.id}? This cannot be undone.`)) return;
    try {
      await dispatch(deleteAdminOrder(order.id)).unwrap();
      if (String(selectedOrder?.id) === String(order.id)) setSelectedOrder(null);
      toast.success("Order deleted");
    } catch (deleteError) {
      toast.error(deleteError || "Unable to delete order");
    }
  };

  const sortedOrders = useMemo(() => [...orders].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  ), [orders]);
  const filteredOrders = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return sortedOrders;
    return sortedOrders.filter((order, index) => [
      String(index + 1),
      String(order.id),
      order.customer?.name,
      order.customer?.email,
      order.status,
    ].some((value) => value?.toLowerCase().includes(query)));
  }, [sortedOrders, debouncedSearch]);

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-serif text-[#491225]">
          Order Management
        </h1>

        <p className="mt-2 text-sm text-[#8B7276]">
          View customer orders and update their status.
        </p>
      </div>

      <label className="relative mb-5 block max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7276]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search orders..."
          aria-label="Search orders"
          className="w-full rounded-lg border border-[#D8C3C7] bg-[#FEF7F2] py-3 pl-10 pr-4 text-sm text-[#491225] outline-none focus:border-[#491225]"
        />
      </label>

      <div className="overflow-hidden rounded-xl border border-[#E9DED4] bg-[#FEF7F2]">
        {loading ? (
          <p className="p-8 text-center text-[#8B7276]">
            Loading orders...
          </p>
        ) : error ? (
          <p className="p-8 text-center text-red-600">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p className="p-8 text-center text-[#8B7276]">
            {orders.length ? "No orders match your search." : "No orders available."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-[#491225] text-white">
                <tr>
                  <th className="px-5 py-4">Order #</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Details</th>
                  <th className="px-5 py-4">Delete</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const orderNumber = sortedOrders.findIndex((item) => String(item.id) === String(order.id)) + 1;
                  return (
                  <tr
                    key={order.id}
                    className="border-t border-[#E9DED4] text-[#491225]"
                  >
                    <td className="px-5 py-4">#{orderNumber}</td>

                    <td className="px-5 py-4">
                      {order.customer?.name || "Customer"}
                    </td>

                    <td className="px-5 py-4">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      {formatPrice(Number(order.total || 0))}
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.status || "Pending"}
                        onChange={(event) =>
                          handleStatusChange(
                            order.id,
                            event.target.value
                          )
                        }
                        className="rounded-lg border border-[#D8C3C7] bg-white px-3 py-2 text-xs outline-none"
                      >
                        {orderStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-[#491225] hover:text-[#8B7276]"
                        aria-label="View order details"
                      >
                        <Eye size={19} />
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleDelete(order)}
                        className="text-red-700 hover:text-red-900"
                        aria-label={`Delete order ${orderNumber}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-[#FEF7F2] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-serif text-[#491225]">
                Order #{selectedOrder.id}
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-[#491225]"
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[#8B7276]">Customer</p>
                <p className="mt-1 text-[#491225]">
                  {selectedOrder.customer?.name || "Customer"}
                </p>
              </div>

              <div>
                <p className="text-[#8B7276]">Email</p>
                <p className="mt-1 break-all text-[#491225]">
                  {selectedOrder.customer?.email || "—"}
                </p>
              </div>

              <div>
                <p className="text-[#8B7276]">Order Status</p>
                <p className="mt-1 text-[#491225]">
                  {selectedOrder.status || "Pending"}
                </p>
              </div>

              <div>
                <p className="text-[#8B7276]">Total</p>
                <p className="mt-1 text-[#491225]">
                  {formatPrice(Number(selectedOrder.total || 0))}
                </p>
              </div>
            </div>

            <h3 className="mb-3 mt-7 font-semibold text-[#491225]">
              Ordered Products
            </h3>

            <div className="space-y-3">
              {(selectedOrder.products || []).map((item, index) => (
                <div
                  key={item.id || item.productId || index}
                  className="flex items-center justify-between gap-4 rounded-lg bg-[#F5E8D5] p-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#491225]">
                      {item.name || item.product?.name || "Product"}
                    </p>

                    <p className="mt-1 text-[#8B7276]">
                      Quantity: {item.quantity || 1}
                    </p>
                  </div>

                  <p className="shrink-0 text-[#491225]">
                    {formatPrice(
                      Number(item.price || item.product?.price || 0) *
                        Number(item.quantity || 1)
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
