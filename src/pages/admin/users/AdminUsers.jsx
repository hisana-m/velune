
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search } from "lucide-react";
import toast from "react-hot-toast";

import {
  deleteAdminUser,
  fetchAdminUsers,
  toggleUserBlock,
} from "../../../redux/adminUserSlice";

export default function AdminUsers() {
  const dispatch = useDispatch();

  const { users, loading, error } = useSelector(
    (state) => state.adminUsers
  );

  const currentUser = useSelector((state) => state.auth.user);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAdminUsers());
  }, [dispatch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 1000);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const handleToggleBlock = async (user) => {
    if (user.role === "admin") {
      toast.error("Admin accounts cannot be blocked here");
      return;
    }

    try {
      await dispatch(toggleUserBlock(user)).unwrap();

      toast.success(
        user.isBlocked
          ? "User unblocked successfully"
          : "User blocked successfully"
      );
    } catch (error) {
      toast.error(error || "Unable to update user");
    }
  };

  const handleDelete = async (user) => {
    if (user.role === "admin") {
      toast.error("Admin accounts cannot be deleted here");
      return;
    }
    if (String(user.id) === String(currentUser?.id)) {
      toast.error("You cannot delete your own account here");
      return;
    }
    if (!window.confirm(`Delete ${user.name || user.email}? This cannot be undone.`)) return;

    try {
      await dispatch(deleteAdminUser(user.id)).unwrap();
      toast.success("User deleted");
    } catch (deleteError) {
      toast.error(deleteError || "Unable to delete user");
    }
  };

  const customers = useMemo(
    () => users.filter((user) => user.role !== "admin"),
    [users]
  );
  const filteredCustomers = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((user) =>
      [user.name, user.email].some((value) => value?.toLowerCase().includes(query))
    );
  }, [customers, debouncedSearch]);

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-serif text-[#491225]">
          User Management
        </h1>

        <p className="mt-2 text-sm text-[#8B7276]">
          View registered customers and manage their access.
        </p>
      </div>

      <div className="mb-5 rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-5">
        <p className="text-sm text-[#8B7276]">Total Customers</p>

        <h2 className="mt-2 text-2xl font-semibold text-[#491225]">
          {customers.length}
        </h2>
      </div>

      <label className="relative mb-5 block max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7276]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search users..."
          aria-label="Search users"
          className="w-full rounded-lg border border-[#D8C3C7] bg-[#FEF7F2] py-3 pl-10 pr-4 text-sm text-[#491225] outline-none focus:border-[#491225]"
        />
      </label>

      <div className="overflow-hidden rounded-xl border border-[#E9DED4] bg-[#FEF7F2]">
        {loading ? (
          <p className="p-8 text-center text-[#8B7276]">
            Loading users...
          </p>
        ) : error ? (
          <p className="p-8 text-center text-red-600">{error}</p>
        ) : filteredCustomers.length === 0 ? (
          <p className="p-8 text-center text-[#8B7276]">
            {customers.length ? "No users match your search." : "No customers found."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#491225] text-white">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Joined (recorded)</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((user) => {
                  const isCurrentUser =
                    String(user.id) === String(currentUser?.id);
                  const joinedAt = user.createdAt || user.joinedAt || user.registeredAt;
                  const joinedDate = joinedAt && !Number.isNaN(new Date(joinedAt).getTime())
                    ? new Date(joinedAt).toLocaleDateString()
                    : "Not available";

                  return (
                    <tr
                      key={user.id}
                      className="border-t border-[#E9DED4] text-[#491225]"
                    >
                      <td className="px-5 py-4 font-medium">
                        {user.name || "Customer"}
                      </td>

                      <td className="px-5 py-4">{user.email}</td>

                      <td className="px-5 py-4">{joinedDate}</td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            user.isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                        <button
                          disabled={isCurrentUser}
                          onClick={() => handleToggleBlock(user)}
                          className={`rounded-lg px-4 py-2 text-xs text-white disabled:cursor-not-allowed disabled:opacity-40 ${
                            user.isBlocked
                              ? "bg-green-700 hover:bg-green-800"
                              : "bg-red-700 hover:bg-red-800"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>
                        <button
                          disabled={isCurrentUser}
                          onClick={() => handleDelete(user)}
                          className="rounded-lg bg-[#8B1E32] px-4 py-2 text-xs text-white hover:bg-[#6F1728] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Delete
                        </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
