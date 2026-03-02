import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem("gs_token") || null);

    useEffect(() => {
        const saved = localStorage.getItem("gs_user");
        const storedToken = localStorage.getItem("gs_token");
        if (saved && storedToken) {
            // Validate the token against the API; clear if stale
            fetch(`${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/users/profile`, {
                headers: { Authorization: `Bearer ${storedToken}` },
            })
                .then((r) => {
                    if (r.ok) {
                        setUser(JSON.parse(saved));
                    } else {
                        // Token expired or invalid — clear everything
                        localStorage.removeItem("gs_token");
                        localStorage.removeItem("gs_user");
                        setToken(null);
                    }
                })
                .catch(() => {
                    // Network error — use cached user so the app stays usable offline
                    setUser(JSON.parse(saved));
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        const response = await authService.login(email, password);
        const accessToken = response.data?.accessToken;
        const userData = response.data?.user;

        if (accessToken && userData) {
            setToken(accessToken);
            setUser(userData);
            localStorage.setItem("gs_token", accessToken);
            localStorage.setItem("gs_user", JSON.stringify(userData));
        }
        return response;
    };

    const register = async (formData) => {
        const response = await authService.register(formData);
        const accessToken = response.data?.accessToken;
        const userData = response.data?.user;

        if (accessToken && userData) {
            setToken(accessToken);
            setUser(userData);
            localStorage.setItem("gs_token", accessToken);
            localStorage.setItem("gs_user", JSON.stringify(userData));
        }
        return response;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("gs_token");
        localStorage.removeItem("gs_user");
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("gs_user", JSON.stringify(updatedUser));
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be inside AuthProvider");
    return ctx;
};

export default AuthContext;
