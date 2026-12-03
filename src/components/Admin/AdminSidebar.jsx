
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingBag,
  Mail,
  UserCircle,
  LogOut,
} from "lucide-react";
import { logout } from "../../redux/authSlice";
import toast from "react-hot-toast";

const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    name: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    name: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    name: "Messages",
    path: "/admin/messages",
    icon: Mail,
  },
  {
    name: "My Profile",
    path: "/admin/profile",
    icon: UserCircle,
  },
];

export default function AdminSidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#491225] text-[#FEF7F2] lg:sticky lg:top-0 lg:h-screen lg:min-h-0 lg:w-64 lg:self-start lg:overflow-y-auto">
      <div className="border-b border-white/15 px-6 py-6">
        <h1 className="text-2xl font-serif tracking-[0.2em]">
          VÉLUNE
        </h1>

        <p className="mt-1 text-xs tracking-widest text-[#D8C3C7]">
          ADMIN PANEL
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 p-4 lg:flex-col lg:flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-[#FEF7F2] text-[#491225]"
                    : "text-[#E5D5D8] hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/15 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-[#E5D5D8] transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
