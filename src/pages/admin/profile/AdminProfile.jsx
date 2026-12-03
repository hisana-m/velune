import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { logout } from "../../../redux/authSlice";
import { getUserById, updateUser } from "../../../services/userService";
import "./AdminProfile.css";

export default function AdminProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const initials = (user?.name || "Admin")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    dispatch(logout());
    toast.success("You have been logged out.");
    navigate("/login", { replace: true });
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    if (!user?.id) return toast.error("We could not find your account.");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match.");

    setChangingPassword(true);
    try {
      const account = await getUserById(user.id);
      if (account.password !== currentPassword) throw new Error("Your current password is incorrect.");
      await updateUser(user.id, { password: newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Your password has been changed.");
    } catch (error) {
      toast.error(error.message || "Unable to update your password.");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl text-[#491225]">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#8B7276]">Store settings</p>
          <h1 className="mt-2 font-serif text-3xl md:text-4xl">Admin Profile</h1>
          <p className="mt-2 text-sm text-[#806E6D]">Manage your administrator account and security.</p>
        </div>
        <button onClick={handleLogout} className="rounded-lg border border-[#491225]/20 px-5 py-3 text-xs uppercase tracking-widest transition hover:bg-[#491225] hover:text-[#FEF7F2]">
          Log out
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
        <section className="rounded-xl border border-[#491225]/10 bg-[#FEF7F2] p-6 md:p-7">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8B7276]">Administrator</p>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#491225] font-serif text-2xl text-[#F5E8D5]">{initials}</div>
            <div>
              <h2 className="font-serif text-2xl">{user?.name || "Store Admin"}</h2>
              <p className="mt-1 break-all text-sm text-[#806E6D]">{user?.email || "—"}</p>
            </div>
          </div>
          <div className="mt-7 space-y-4 border-t border-[#491225]/10 pt-6 text-sm">
            <div><p className="text-xs text-[#8B7276]">Account role</p><p className="mt-1 font-medium">Administrator</p></div>
            <div><p className="text-xs text-[#8B7276]">Account ID</p><p className="mt-1 font-medium">{user?.id || "—"}</p></div>
          </div>
        </section>

        <section className="admin-password-panel">
          <div className="admin-password-heading">
            <p>Account protection</p>
            <h2>Change Password</h2>
          </div>
          <form onSubmit={handlePasswordChange} className="admin-password-form">
            <p className="admin-password-note">Enter your current password, then choose and confirm a new password.</p>
            <label>Current password
              <input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
            </label>
            <label>New password
              <input type="password" autoComplete="new-password" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
            </label>
            <label>Confirm new password
              <input type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </label>
            <button type="submit" disabled={changingPassword}>
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
