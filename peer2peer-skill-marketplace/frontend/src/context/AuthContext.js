import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem("gs_token") || null);

    useEffect(() => {
        const saved = localStorage.getItem("gs_user");
        if (saved && token) {
            setUser(JSON.parse(saved));
        }
        setLoading(false);
    }, [token]);

    const login = async (email, password) => {
        const data = await authService.login(email, password);
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem("gs_token", data.token);
        localStorage.setItem("gs_user", JSON.stringify(data.user));
        return data;
    };

    const register = async (formData) => {
        const data = await authService.register(formData);
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem("gs_token", data.token);
        localStorage.setItem("gs_user", JSON.stringify(data.user));
        return data;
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
