import axiosInstance from "../api/axiosInstance";
import { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
    token: string | null;
    role: "doctor" | "user" | "patient" | string | null;
    email: string | null;
    id: string | null;
    isAuthenticated: boolean;
    login: (token: string, role: string,email: string, id: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode}> = ({ children}) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [role, setRole] = useState<string | null>(localStorage.getItem('role'));
    const [id, setId] = useState<string | null>(() => {
        const stored = localStorage.getItem('id');
        if(stored) return stored;
        const storedToken = localStorage.getItem('id');
        if(storedToken) {
            try {
                const payload = JSON.parse(atob(storedToken.split(".")[1]));
                return payload.id || payload.doctorid || payload.patientId || null;
            } catch {
                return null;
            }
        }
        return null;
    });

    const [email, setEmail] = useState<string | null>(() => {
        const stored = localStorage.getItem('email');
        if(stored) return stored;
        const storedToken = localStorage.getItem('token');
        if(storedToken) {
            try {
                const payload = JSON.parse(atob(storedToken.split(".")[1]));
                return payload.email || null;
            } catch {
                return null;
            }
        }
        return null;
    });

    useEffect(() => {
        const currentToken = localStorage.getItem("token");
        if(currentToken) {
            axiosInstance.get("/auth/me")
            .then((res) => {
                if(res.data.role) {
                    setRole(res.data.role);
                    localStorage.setItem("role",res.data.role);
                }
                if(res.data.email) {
                    setEmail(res.data.email);
                    localStorage.setItem("email", res.data.email);
                }
                const serverId = res.data.userId || res.data.doctorId || res.data.patientId;
                if(serverId){
                    setId(serverId);
                    localStorage.setItem("id",serverId);
                }
            })
            .catch(() => {});
        }
    }, [token]);

    const login = (newToken: string, newRole: string, newEmail: string, newId: string)=> {
        setToken(newToken);
        setRole(newRole);
        setEmail(newEmail);
        if(newId) {
            setId(newId);
            localStorage.setItem("id", newId);
        }
        localStorage.setItem("token", newToken);
        localStorage.setItem("role",newRole);
        localStorage.setItem("email", newEmail);
    };

    const logout = () => {
        setToken(null);
        setRole(null);
        setEmail(null);
        setId(null);
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        localStorage.removeItem('id');
        window.location.href = "/login";
    };

    const isAuthenticated = !!token;;

    return(
        <AuthContext.Provider value={{ token, role, email, id, isAuthenticated, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if(!context){
        throw new Error("useAuth must be used within a AuthProvide");
    }
    return context;
};