import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { logout } from "../../redux/authSlice";
import {getUserById,updateUser} from "../../services/userService"

const API_URL = "http://localhost:3000";

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const initials = (user?.name || "V")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const [details, setDetails] = useState({ phone: "", address: "" });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(user?.id || user?.email));
 const [currentPassword,setCurrentPassword]=useState("")
 const [newPassword,setNewPassword]=useState("")
 const [confirmPassword,setConfirmPassword]=useState("")
 const [changingPassword,setChangingPassword]=useState(false)

  useEffect(() => {
    if (!user?.id && !user?.email) {
      return undefined;
    }

    let active = true;
    async function loadAccount() {
      try {
        const [usersResponse, ordersResponse] = await Promise.all([
          user?.id ? fetch(`${API_URL}/users/${user.id}`) : Promise.resolve(null),
          fetch(`${API_URL}/orders`),
        ]);
        const account = usersResponse?.ok ? await usersResponse.json() : {};
        if (!ordersResponse.ok) throw new Error("Unable to load your orders.");
        const allOrders = await ordersResponse.json();
        const mine = allOrders.filter((order) => order.userId
          ? String(order.userId) === String(user?.id)
          : order.customer?.email?.toLowerCase() === user?.email?.toLowerCase());
        mine.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        const latestShipping = mine[0]?.customer || {};
        if (active) {
          setDetails({
            phone: account.phone || latestShipping.phone || "",
            address: account.address || [latestShipping.address, latestShipping.city, latestShipping.country].filter(Boolean).join(", "),
          });
          setOrders(mine);
        }
      } catch (error) {
        if (active) toast.error(error.message || "Unable to load account details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAccount();
    return () => { active = false; };
  }, [user?.id, user?.email]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("You have been logged out.");
    navigate("/", { replace: true });
  };

  const handlePasswordChange=async (event)=>{
    event.preventDefault();

    if(!user?.id)return toast.error("we could not find your account")
      if(newPassword!==confirmPassword){
        return toast.error("your password has not match")
      }
      setChangingPassword(true)

      try{
        const account=await getUserById(user.id);

        if(account.password!==currentPassword){
          throw new Error("yout current password is incorrect");
        }
        await updateUser(user.id,{password:newPassword});
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
        toast.success("your password has been changed");
      }catch (error){
        toast.error(error.messeage||"unable to update your password")
      }finally{
        setChangingPassword(false)
      }
  }
 


  const quickLinks = [
        { label: "My Orders", detail: "Review your purchases", to: "/orders" },
        { label: "My Wishlist", detail: "Your saved pieces", to: "/wishlist" },
      ];

  return (
    <main className="min-h-screen bg-[#F5E8D5] px-5 py-12 text-[#491225] md:px-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-[#491225] px-7 py-9 text-[#FEF7F2] shadow-lg md:px-10 md:py-12">
          <p className="text-xs uppercase tracking-[0.3em] text-[#D8C3C7]">Your VÉLUNE Account</p>
          <div className="relative mt-5 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="flex items-center gap-4">
              <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F2D9AE] via-[#D4AE77] to-[#A77D4B] p-[2px] shadow-[0_8px_24px_rgba(0,0,0,0.24)]">
                <div className="flex h-full w-full items-center justify-center rounded-full border border-[#491225]/35 bg-[#5A1D32] font-serif text-2xl tracking-wide text-[#F5E8D5]">
                  {initials}
                </div>
              </div>
              <div>
                <h1 className="font-serif text-3xl md:text-4xl">{user?.name || "Welcome"}</h1>
                <p className="mt-2 text-sm text-[#E5D5D8]">{user?.email}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="inline-flex w-fit items-center gap-2 border border-[#F5E8D5]/60 px-5 py-3 text-xs uppercase tracking-widest transition hover:bg-[#F5E8D5] hover:text-[#491225]">
              Log out
            </button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl bg-[#FEF7F2] p-8 text-center text-sm text-[#806E6D]">Loading your account...</div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
            <section className="rounded-xl border border-[#491225]/10 bg-[#FEF7F2] p-6 md:p-7">
              <p className="text-xs uppercase tracking-[0.25em] text-[#8B7276]">Account details</p>
              <h2 className="mt-2 font-serif text-2xl">Your Details</h2>
              <div className="mt-6 space-y-5 text-sm">
                <div><p className="text-xs text-[#8B7276]">Full name</p><p className="mt-1 font-medium">{user?.name || "—"}</p></div>
                <div><p className="text-xs text-[#8B7276]">Email address</p><p className="mt-1 break-all font-medium">{user?.email || "—"}</p></div>
                <div><p className="text-xs text-[#8B7276]">Phone number</p><p className="mt-1 font-medium">{details.phone || "Not provided"}</p></div>
                <div>
                  <p className="text-xs text-[#8B7276]">Delivery address</p>
                  <p className="mt-1 font-medium">{details.address || "Your address will appear here after your first order."}</p>
                </div>
              </div>
            </section>

            <div className="space-y-6">
              <section className="grid gap-4 sm:grid-cols-2">
                {quickLinks.map(({ label, detail, to }) => (
                  <Link key={label} to={to} className="group flex items-center gap-4 rounded-xl border border-[#491225]/10 bg-[#FEF7F2] p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                    <span className="min-w-0 flex-1"><span className="block font-serif text-lg">{label}</span><span className="mt-1 block text-xs text-[#806E6D]">{detail}</span></span>
                    <span className="text-xs uppercase tracking-wider text-[#8B7276] group-hover:text-[#491225]">Open</span>
                  </Link>
                ))}
              </section>


                <section className="overflow-hidden rounded-xl border border-[#491225]/10 bg-[#FEF7F2]">
                  <div className="flex items-center justify-between gap-3 border-b border-[#491225]/10 px-6 py-5">
                    <div><p className="text-xs uppercase tracking-[0.25em] text-[#8B7276]">Order tracking</p><h2 className="mt-1 font-serif text-2xl">Recent Orders</h2></div>
                    <Link to="/orders" className="text-xs uppercase tracking-wider hover:underline">All orders</Link>
                  </div>
                  {orders.length === 0 ? (
                    <div className="px-6 py-9 text-center"><p className="text-sm text-[#806E6D]">Your orders and tracking updates will appear here.</p><Link to="/collections" className="mt-4 inline-block text-xs uppercase tracking-widest underline">Explore jewellery</Link></div>
                  ) : (
                    <div className="divide-y divide-[#491225]/10">
                      {orders.slice(0, 3).map((order) => (
                        <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                          <div><p className="text-sm font-medium">Order #{order.id}</p><p className="mt-1 text-xs text-[#806E6D]">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Date unavailable"}</p></div>
                          <span className="rounded-full bg-[#F1E5D9] px-3 py-1 text-xs text-[#72515A]">{order.status || "Pending"}</span>
                          <Link to={`/orders/${order.id}`} className="inline-flex items-center text-xs uppercase tracking-wider hover:underline">Track order</Link>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
                <section>
                  <form onSubmit={handlePasswordChange} >
                    <input 
                    type="text"
                    placeholder="current password"
                    required value={currentPassword}
                    onChange={(event)=>setCurrentPassword(event.target.value)}
                    />
                    <br/>

                    <input
                    type="text"
                    placeholder="new Password"
                    required value={newPassword}
                    onChange={(event)=>setNewPassword(event.target.value)}
                    />
                    <br/>

                    <input
                    type="text"
                    placeholder="confirm Password"
                    required value={confirmPassword}
                    onChange={(event)=>setConfirmPassword(event.target.value)}
                    />

                    <br/>
                    <br/>
                    <button type="submit" disable={changingPassword} >
                      {changingPassword?"updating..":"update password"}
                    </button>


                
                  </form>
                </section>
                


            </div>
          </div>
        )}
      </div>
    </main>
  );
}
