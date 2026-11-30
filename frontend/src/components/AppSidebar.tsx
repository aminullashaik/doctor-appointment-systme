import { Activity, Calendar, LogIn, LogOut, Stethoscope, User } from "lucide-react";
import { useAuth } from "@/context/authContext";
import { useLocation, useNavigate } from "react-router-dom";



export function AppSidebar() {
    const {isAuthenticated, role, email, logout} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // check which page is open
    const isActive = (path: string) => location.pathname === path;

    return (
        <aside className="fixed w-46 min-h-screen bg-slate-900 border border-slate-800 flex flex-col justify-between p-4">
            {/* Top Brand */}
            <div className="space-y-6">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Stethoscope className="w-5 h-5"/>
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-white tracking-wider">JSB Hospital</h2>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        {isAuthenticated ? `${role} Portal` : "Public Portal"}
                        </span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="space-y-1 text-xs">
                    {/* Public */}
                    {!isAuthenticated && (
                        <button
                        onClick={() => navigate("/doctors")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/") || isActive("/doctors")
                            ? "bg-emerald-600 text-white font-semibold shadow"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <Stethoscope className="w-4 h-4"/> Find Doctors
                        </button>
                    )}
                    {/* Admin */}
                    {role === "admin" && (
                        <>
                        <p className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            Management
                        </p>
                        <button
                        onClick={() => navigate("/doctors")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                        isActive("/doctors")
                        ? "bg-emerald-600 text-white font-semibold"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <Stethoscope className="w-4 h-4"/> Doctors
                        </button>
                        <button
                        onClick={() => navigate("/patients")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/patient")
                            ? "bg-emerald-600 text-white font-semibold"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <User className="w-4 h-4"/> Patients
                        </button>
                        <button
                        onClick={() => navigate("/appointments")}
                        className={`w-full flex items-center gap3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/appointments")
                            ? "bg-emerald-600 text-white font-semibold shadow"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <Calendar className="w-4 h-4"/> All Appointments
                        </button>

                        </>
                    )}

                    {/* Doctor */}
                    {isAuthenticated && role === "doctor" && (
                        <>
                        <p className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            Doctor Workspace
                        </p>
                        <button
                        onClick={() => navigate("/appointments")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/appointments")
                            ? "bg-emerald-600 text-white font-semibold shadow"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <Activity className="w-4 h-4"/> Manage My Status
                        </button>
                        </>
                    )}

                    {/* Patient */}
                    {isAuthenticated && role === "patient" && (
                        <>
                        <p className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            Patient Care
                        </p>
                        <button
                        onClick={() => navigate("/doctors")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/doctors") || isActive("/")
                            ? "bg-emerald-600 text-white font-semibold shadow"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                        <Stethoscope className="w-4 h-4 text-emerald-400" /> Find Doctors
                        </button>
                        <button
                        onClick={() => navigate("/appointments")}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            isActive("/appointments")
                            ? "bg-emerald-600 text-white font-semibold shadow"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                        >
                            <Calendar className="w-4 h-4"/> My Appointments
                        </button>
                        

                        </>
                    )}
                </nav>
            </div>

            <div className="pt-4 border-t border-slate-800">
                {isAuthenticated ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 px-2">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs uppercase">
                                {(email || "u").charAt(0)}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-xs font-semibold text-white truncate">{email}</p>
                                <p className="text-[10px] text-slate-400 capitalize">{role}</p>

                            </div>
                        </div>
                        <button
                        onClick={() => {
                            logout();
                            navigate("/doctors");
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4"/> Log Out
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <button
                        onClick={() => navigate("/login")}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer shadow-lg shadow-emerald-950/40"
                        >
                            <LogIn className="w-4 h-4"/> SignIN or LogIn
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}
export default AppSidebar;