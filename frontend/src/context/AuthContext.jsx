import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user")) || null
    );

    const [token, setToken] = useState(
        localStorage.getItem("token") || null
    );

    const login = (userData, accessToken, refreshToken) => {

        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", refreshToken);

        setUser(userData);
        setToken(accessToken);

    };

    const logout = () => {

        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");

        setUser(null);
        setToken(null);

    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );

};

export const useAuth = () => useContext(AuthContext);