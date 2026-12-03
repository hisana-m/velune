import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";

const API_URL = "http://localhost:3000";

export default function AccountStatusGuard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isLoggedIn } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isLoggedIn || !user?.id || user.role === "admin") {
      return;
    }

    let isChecking = false;

    const checkAccountStatus = async () => {
      if (isChecking) return;

      isChecking = true;

      try {
        const response = await fetch(
          `${API_URL}/users/${user.id}`
        );

        if (!response.ok) return;

        const latestUser = await response.json();

        if (latestUser.isBlocked === true) {
          dispatch(logout());

          navigate("/login", {
            replace: true,
            state: {
              blockedMessage:
                "Your account has been blocked. Please contact support.",
            },
          });
        }
      } catch (error) {
        console.error("Account status check failed:", error);
      } finally {
        isChecking = false;
      }
    };

    // Check immediately when the guard starts.
    checkAccountStatus();

    // Check again every 3 seconds.
    const interval = setInterval(checkAccountStatus, 3000);

    return () => clearInterval(interval);
  }, [dispatch, navigate, user?.id, user?.role, isLoggedIn]);

  return null;
}