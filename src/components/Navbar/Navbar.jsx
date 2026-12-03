
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  User as UserIcon,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";
import Logo from "./Logo";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHomeAtTop, setIsHomeAtTop] = useState(false);

  const location = useLocation();

  const cartItems = useSelector((state) => state.cart?.items) || [];
  const wishlistItems = useSelector((state) => state.wishlist?.items) || [];

  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

  // CHECK AUTH PAGE
  const isAuthPage = location.pathname === "/login";

  // CART COUNT
  const cartCount = Array.isArray(cartItems)
    ? cartItems.reduce(
        (total, item) => total + Number(item?.quantity || 0),
        0
      )
    : 0;

  // WISHLIST COUNT
  const wishlistCount = Array.isArray(wishlistItems)
    ? wishlistItems.length
    : 0;

  // NAVIGATION LINKS
  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  // Switch the navbar when the scrolling content reaches it.
  useEffect(() => {
    const updateHomeScrollState = () => {
      if (location.pathname !== "/") {
        setIsHomeAtTop(false);
        return;
      }

      const wave = document.getElementById("home-hero-wave");
      const header = document.getElementById("site-navbar");
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const waveTop = wave?.getBoundingClientRect().top ?? Infinity;

      setIsHomeAtTop(waveTop > headerBottom);
    };

    updateHomeScrollState();

    window.addEventListener("scroll", updateHomeScrollState, { passive: true });
    window.addEventListener("resize", updateHomeScrollState);

    return () => {
      window.removeEventListener("scroll", updateHomeScrollState);
      window.removeEventListener("resize", updateHomeScrollState);
    };
  }, [location.pathname]);

  // NAVBAR BACKGROUND
  const navbarColor =
    isHomeAtTop
      ? "bg-black"
      : "bg-[#491225]";

  // NAVBAR ICONS
  const icons = [
    {
      name: "Profile",
      path: isLoggedIn ? "/profile" : "/login",
      count: 0,
      icon: <UserIcon size={18} strokeWidth={1.4} className="h-[18px] w-[18px]" />,
    },
    {
      name: "Wishlist",
      path: "/wishlist",
      count: wishlistCount,
      icon: <Heart size={18} strokeWidth={1.4} className="h-[18px] w-[18px]" />,
    },
    {
      name: "Cart",
      path: "/cart",
      count: cartCount,
      icon: <ShoppingBag size={18} strokeWidth={1.4} className="h-[18px] w-[18px]" />,
    },
  ];


  return (
    <header id="site-navbar" className="sticky top-0 z-50 w-full">

      {isAuthPage ? (
        // LOGIN / REGISTER NAVBAR - ONLY LOGO
        <div className="flex h-[85px] w-full items-center justify-center bg-[#491225]">
          <Link to="/" aria-label="VÉLUNE Home">
            <Logo />
          </Link>
        </div>
      ) : (
        <>
          {/* MAIN NAVBAR */}
          <div
            className={`relative flex h-[85px] items-center justify-between px-5 transition-colors duration-500 md:px-10 ${navbarColor}`}
          >
            <div className="w-20" />

            {/* CENTER LOGO */}
            <Logo />

            {/* RIGHT ICONS */}
            <div className="flex items-center gap-4 text-[#F5E8D5] md:gap-6">

              {/* PROFILE ICON */}
              <Link
                to={icons[0].path}
                title={isLoggedIn ? "My Profile" : "Login"}
                aria-label={isLoggedIn ? "Go to my profile" : "Go to login"}
                className="flex items-center justify-center transition duration-200 hover:text-[#A66B7D]"
              >
                {icons[0].icon}
              </Link>

              {/* WISHLIST AND CART */}
              {icons.slice(1).map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  title={item.name}
                  aria-label={`${item.name} with ${item.count} items`}
                  className="relative flex items-center justify-center transition duration-200 hover:text-[#A66B7D]"
                >
                  {item.icon}

                  {item.count > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F5E8D5] px-1 text-[9px] font-semibold text-[#491225] shadow-xs">
                      {item.count > 99 ? "99+" : item.count}
                    </span>
                  )}
                </Link>
              ))}

              {/* MOBILE MENU BUTTON */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="ml-1 flex items-center justify-center p-1 text-[#F5E8D5] transition duration-200 hover:text-[#A66B7D] md:hidden focus:outline-hidden"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? (
                  <X size={19} strokeWidth={1.4} />
                ) : (
                  <Menu size={19} strokeWidth={1.4} />
                )}
              </button>
            </div>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav
            className={`hidden h-[50px] items-center justify-center gap-10 text-[#F5E8D5] transition-colors duration-500 md:flex ${navbarColor}`}
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="font-['Syne'] text-[11px] font-medium uppercase tracking-[1.8px] transition hover:text-[#A66B7D]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* MOBILE NAVIGATION */}
          <div
            className={`overflow-hidden bg-[#FEF7F2] transition-all duration-300 md:hidden ${
              menuOpen ? "max-h-72 py-6" : "max-h-0"
            }`}
          >
            <nav className="flex flex-col items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                  className="font-['Syne'] text-xs uppercase tracking-[2px] text-[#491225] transition hover:text-[#A66B7D]"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}
    </header>
  );
};

export default Navbar;
