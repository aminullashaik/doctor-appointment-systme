import axiosInstance from "@/api/axiosInstance";
import { useAuth } from "../context/authContext";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, MapPin, Phone, User, UserPlus } from "lucide-react";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "@/components/ui/button";

export function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [address, setAddress] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const {login} = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            // send to backend
            const response = await axiosInstance.post("/auth/signup", {
                name,
                email,
                phoneNumber,
                password,
                address,
            });
            //Extract token and data
            const token = response.data.token || response.data.createToken;
            const patient = response.data.patient;
            const role = patient?.role || "patient";
            const id = patient?.id;

            //save to authcontext,localstorage
            login(token, role, email, id);

            navigate("/doctors");
        } catch (err: any) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return(
        <div
        className="h-screen w-full flex items-center justify-center p-4 bg-cover bg-center bg-fixed relative overflow-hidden"
        style={{
            backgroundImage: `url('https://zealousys.com/wp-content/uploads/2023/11/Doctor-Appointment-App-Development-Explained.webp')`,
        }}
        >
            {/** Dark bg */}
            <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"></div>

            {/** Signup card */}
            <div className="relative z-17 w-full max-w-lg max-h-[85vh] flex flex-col bg-slate-900/90 border border-slate-700/60 rounded-2xl shadow-2xl p-8 backdrop-blur-md my-8 overflow-y-auto overscroll-contain">
            
            {/** Header */}
            <div className="text-center mb-6 shrink">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-3">
                <UserPlus className="w-6 h-6"/>
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Patient Registration</h2>
                <p className="text-sm text-slate-400 mt-1">
                    Create an account to book an Appointment
                </p>
            </div>

            {/** Error Banner */}
            {error && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                    <span>{error}</span>
                </div>
            )}

            {/** Register Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

                {/** Full Name */}
                <div>
                    <Label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Full Name
                    </Label>
                    <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <input
                        type="text"
                        value={name}
                        onChange={(e)=> setName(e.target.value)}
                        placeholder="Aminulla Shaik"
                        required
                        className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-800/80 border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                    </div>

                </div>

                {/**Email and PhNo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/** Email */}
                    <div>
                        <Label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Email Address
                        </Label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                            <input
                            type="email"
                            value={email}
                            onChange={(e)=> setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                            className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                            />
                        </div>
                    </div>

                    {/** Phone Number */}
                    <div>
                        <Label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Phone Number
                        </Label>
                        <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                            <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="7981775691"
                            className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                            />
                        </div>
                    </div>
                </div>
                
                {/** Password */}
                <div>
                    <Label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Password
                    </Label>
                    <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <Input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="********"
                        required
                        className="w-full h-10 pl-9 pr-10 rounded-lg bg-slate-800/80 border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                        <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                        </button>
                    </div>
                </div>

                {/* Address */}
                <div>
                    <Label className="block text-xs font-medium text-slate-300 mb-1.5">
                        City / Address
                    </Label>
                    <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <Input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter Address"
                        className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-800/80 border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                    </div>
                </div>

                {/* Submit Button */}
                <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 mt-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
                >
                    {loading ? (
                        <>
                        <Loader2 className="w-4 p-4 animate-spin"/>
                        <span>Registering...</span>
                        </>
                    ) : (
                        <span>Create Account</span>
                    )
                    }
                </Button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 pt-5 border-t border-slate-800 text-center">
                <p className="text-xs text-slate-400">
                    Alreday Have a Account?{" "}
                    <Link to="/login" className="text-emerald-400 hover:underline font-medium">
                    Sign in here
                    </Link>
                </p>
            </div>
            </div>
        </div>
    )


}
export default Signup;