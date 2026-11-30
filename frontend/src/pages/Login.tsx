import axiosInstance from "@/api/axiosInstance";
import { useAuth } from "../context/authContext";
import React,{ useState } from "react";
import {useNavigate, Link} from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Stethoscope, Loader2} from "lucide-react"; 

export function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string|null>(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const {login} = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent ) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            //calls backend API
            const response = await axiosInstance.post("/auth/login", {email,password});
            const token = response.data.createToken || response.data.token;
            const user = response.data.admin ||response.data.doctor || response.data.patient || response.data.user;
            const role = user?.role || response.data.role;
            const id = user?.patientId || user?.doctorId || user?.id ||  response.data.id;
            const userEmail = user?.email || response.data.email;

            if(!token){
                throw new Error("No token recevied from server");
            }

            //save the cradentials in localstorage and authcontext
            login(token, role, userEmail, id);

            if(role === "admin") {
                navigate("/doctors");
            } else {
                navigate("/appointments");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
        className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center relative"
        style={{
            backgroundImage: `url('https://zealousys.com/wp-content/uploads/2023/11/Doctor-Appointment-App-Development-Explained.webp')`,
        }}
        >
            {/* Dark background overlay */}
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs"></div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-md bg-slate-900/90 border border-slate-700/60 rounded-2xl p-8 backdrop-blur-md">
            
            {/* Header */}
            <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-3">
                <Stethoscope className="w-6 h-6"/>
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
                <p className="text-sm text-slate-400 mt-1">
                    Sign in to access your appointmnets
                </p>
            </div>

            {/** Error Banner */}
            {error && (
                <div className="mb-4 p-5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                    <span>
                        {error}
                    </span>
                    </div>
            )}

            {/** Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Email Address
                    </label>
                    <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <input
                        type="email"
                        placeholder="name@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"/>

                    </div>
                </div>

                {/** Password */}
                <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Password
                    </label>
                    <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e)=> setPassword(e.target.value)}
                        placeholder="**********"
                        required
                        className="w-full h-10 pl-9 pr-10 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                        <button
                        type="button"
                        onClick={()=> setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer">
                            {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4 "/>}
                        </button>
                    </div>
                </div>

                {/** submit button */}
                <button
                type="submit"
                disabled={loading}
                className="w-full h-10 mt-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
                >
                    {loading ? (
                        <>
                        <Loader2 className="w-4 h-4 animate-spin"/>
                        <span>Signing in...</span>
                        </>
                        ) : (
                            <span>Sign In</span>
                        )}
                </button>
            </form>

            {/** Patient sign up */}
            <div className="mt-6 pt-5 border-t border-slate-800 text-center">
                <p className="text-xs text-slate-400">
                    New patient?{" "}
                    <Link to="/signup" className="text-emerald-400 hover:underline font-medium">
                    Create an account
                    </Link>
                </p>
            </div>
        </div>
    </div>
  );
}

export default Login;