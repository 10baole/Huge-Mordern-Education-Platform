import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();
const API_URL = "http://10.127.7.145:3000";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Khi app load, check token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) decodeToken(token);
    setLoading(false);
  }, []);

  // ✅ Giải mã token + check expired
  const decodeToken = (token) => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      // Check expired JWT (exp là seconds nên phải x1000)
      if (payload.exp * 1000 < Date.now()) {
        console.warn("Token expired — auto logout");
        logout();
        return;
      }

      const userData = {
        userId: payload.sub,
        email: payload.email,
        name: payload.name,
      };

      setUser(userData);
      console.log("✅ User restored:", userData);
    } catch (err) {
      console.error("❌ Error decoding token:", err);
      logout();
    }
  };

  // ✅ Login: lưu token + decode user
  const login = (data) => {
    const token = data.accessToken || data.access_token || data.token;
    if (!token) return;

    localStorage.setItem("token", token);
    decodeToken(token);
  };

  // ✅ Logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  // ===================================================================
  // ✅ UPDATE USER PROFILE (FUNCTION MODIFIED)
  // ===================================================================
  const updateUserProfile = async (data) => {
    const token = localStorage.getItem("token");

    // --- 1. Check for user state, not just token ---
    // We need the user.userId (from the decodeToken function) to build the URL
    if (!token || !user) {
      logout();
      return;
    }

    try {
      // --- 2. Use PATCH method and correct endpoint ---
      const res = await fetch(`${API_URL}/api/users/${user.userId}`, {
        method: "PATCH", // <-- Changed from PUT to PATCH
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (res.status === 401) {
        console.warn("Token expired during update");
        logout();
        return;
      }

      // --- 3. Update local state with the *response* from the server ---
      // This is more robust than just merging 'data', as the server
      // returns the fully updated user object.
      if (res.ok) {
        const updatedUser = await res.json();
        // Merge the response into the previous state
        setUser((prev) => ({ ...prev, ...updatedUser }));
        console.log("✅ Profile updated successfully");
      } else {
        console.error("Failed to update profile");
      }
    } catch (error) {
console.error("Error during profile update:", error);
    }
  };
  // ===================================================================

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUserProfile, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);