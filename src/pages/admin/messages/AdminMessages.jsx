import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, Eye, Mail, Search, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  deleteAdminMessage,
  fetchAdminMessages,
  updateAdminMessageStatus,
} from "../../../redux/adminMessageSlice";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function AdminMessages() {
  const dispatch = useDispatch();
  const { messages, loading, error } = useSelector((state) => state.adminMessages);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAdminMessages());
  }, [dispatch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 1000);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const sortedMessages = [...messages].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  const filteredMessages = sortedMessages.filter((message) => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return true;
    return [message.name, message.email, message.subject, message.message]
      .some((value) => value?.toLowerCase().includes(query));
  });
  const unreadCount = messages.filter(
    (message) => (message.status || "Unread") === "Unread"
  ).length;

  const markAsRead = async (message) => {
    if ((message.status || "Unread") === "Read") return;
    try {
      const updated = await dispatch(
        updateAdminMessageStatus({ id: message.id, status: "Read" })
      ).unwrap();
      setSelectedMessage(updated);
      toast.success("Message marked as read");
    } catch (updateError) {
      toast.error(updateError || "Unable to update message");
    }
  };

  const removeMessage = async (id) => {
    try {
      await dispatch(deleteAdminMessage(id)).unwrap();
      if (String(selectedMessage?.id) === String(id)) setSelectedMessage(null);
      toast.success("Message deleted");
    } catch (deleteError) {
      toast.error(deleteError || "Unable to delete message");
    }
  };

  const openMessage = (message) => {
    setSelectedMessage(message);
    markAsRead(message);
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif text-[#491225]">Contact Messages</h1>
          <p className="mt-2 text-sm text-[#8B7276]">
            Read and manage messages submitted through the contact form.
          </p>
        </div>
        <div className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] px-5 py-3">
          <p className="text-xs text-[#8B7276]">Unread messages</p>
          <p className="mt-1 text-xl font-semibold text-[#491225]">{unreadCount}</p>
        </div>
      </div>

      <label className="relative mb-5 block max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7276]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search messages..."
          aria-label="Search messages"
          className="w-full rounded-lg border border-[#D8C3C7] bg-[#FEF7F2] py-3 pl-10 pr-4 text-sm text-[#491225] outline-none focus:border-[#491225]"
        />
      </label>

      <div className="overflow-hidden rounded-xl border border-[#E9DED4] bg-[#FEF7F2]">
        {loading ? (
          <p className="p-8 text-center text-[#8B7276]">Loading messages...</p>
        ) : error ? (
          <p className="p-8 text-center text-red-600">{error}</p>
        ) : filteredMessages.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="mx-auto mb-3 text-[#8B7276]" size={28} />
            <p className="text-[#491225]">{messages.length ? "No messages match your search." : "No contact messages yet."}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#491225] text-white">
                <tr>
                  <th className="px-5 py-4">Sender</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Received</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((message) => {
                  const unread = (message.status || "Unread") === "Unread";
                  return (
                    <tr key={message.id} className="border-t border-[#E9DED4] text-[#491225]">
                      <td className="px-5 py-4">
                        <p className={`font-medium ${unread ? "" : "font-normal"}`}>
                          {message.name || "Customer"}
                        </p>
                        <a className="mt-1 block text-xs text-[#8B7276] hover:underline" href={`mailto:${message.email}`}>
                          {message.email}
                        </a>
                      </td>
                      <td className="px-5 py-4">{message.subject || "—"}</td>
                      <td className="px-5 py-4 text-[#72515A]">{formatDate(message.createdAt)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs ${unread ? "bg-[#F1D9C2] text-[#7B421A]" : "bg-green-100 text-green-700"}`}>
                          {unread ? "Unread" : "Read"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button onClick={() => openMessage(message)} className="text-[#491225] hover:text-[#8B7276]" aria-label="View message">
                            <Eye size={18} />
                          </button>
                          {unread && (
                            <button onClick={() => markAsRead(message)} className="text-green-700 hover:text-green-900" aria-label="Mark as read">
                              <Check size={18} />
                            </button>
                          )}
                          <button onClick={() => removeMessage(message.id)} className="text-red-700 hover:text-red-900" aria-label="Delete message">
                            <Trash2 size={18} />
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

      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedMessage(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="message-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-xl rounded-xl bg-[#FEF7F2] p-6 text-[#491225] shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8B7276]">Contact message</p>
                <h2 id="message-title" className="mt-1 text-xl font-serif">{selectedMessage.subject || "No subject"}</h2>
              </div>
              <button onClick={() => setSelectedMessage(null)} aria-label="Close message" className="text-[#491225]"><X size={21} /></button>
            </div>
            <div className="mb-5 grid gap-3 border-b border-[#E9DED4] pb-5 text-sm sm:grid-cols-2">
              <div><p className="text-xs text-[#8B7276]">From</p><p className="mt-1">{selectedMessage.name || "Customer"}</p></div>
              <div><p className="text-xs text-[#8B7276]">Email</p><a className="mt-1 block break-all hover:underline" href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a></div>
              <div className="sm:col-span-2"><p className="text-xs text-[#8B7276]">Received</p><p className="mt-1">{formatDate(selectedMessage.createdAt)}</p></div>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7 text-[#72515A]">{selectedMessage.message}</p>
          </section>
        </div>
      )}
    </div>
  );
}
