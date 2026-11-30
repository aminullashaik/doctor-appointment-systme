import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/authContext";
import patientService from "@/services/patientServices";
import type { Patient } from "@/types/patient";
import { Loader2, Phone, Search, Trash2, User, UserCheck, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export function PatientPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    //Search and Filter
    const [searchTerm, setSearchTerm] = useState("");

    const { role } = useAuth();

    // Loading from backend
    const loadPatinet = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await patientService.getAllPatients();
            setPatients(data);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load Patients");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPatinet();
    }, []);

    //Filter patinets
    const filteredPatients = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return patients.filter((patient) => {
            return (
                patient.name.toLowerCase().includes(term) ||
                patient.email.toLowerCase().includes(term) ||
                patient.phoneNumber.toLowerCase().includes(term) ||
                patient.patientId.toLowerCase().includes(term)
            );
        });
    }, [patients, searchTerm]);


    // Handle Delete 
    const handleDeletePatient = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure to delete ${name}?`)) return;
        try {
            await patientService.deletePatient(id);
            loadPatinet();
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to delete patient");
        }
    };

    return (

        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-6 ml-44">
            <div className="max-w-7xl mx-auto w-full space-y-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-b-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-tight">Registered Patients</h1>
                            <p className="text-xs text-slate-400">
                                Directory of patients who self-registered
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
                        <UserCheck className="w-4 h-4 text-emerald-400" />
                        <span>Self-Registered Patients:<strong className="text-white ml-1">{patients.length}</strong></span>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                        type="text"
                        placeholder="Search by details"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-11 pl-10 pr-3 rounded-xl bg-slate-900 border-slate-800 text-white text-sm placeholder:text-slate-500 focus:border-emerald-500"
                    />
                </div>

                {/* Patient Table */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                        <p className="text-sm">Loading Patients recods...</p>
                    </div>
                ) : error ? (
                    <div className="p-6 text-center rounded-2xl bg-red-500/10 border border-rose-500/20 text-rose-400">
                        {error}
                    </div>
                ) : filteredPatients.length === 0 ? (
                    <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400">
                        <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-white">No Patient found</p>
                        <p className="text-xs text-slate-500 mt-1">
                            {searchTerm ? "No patient matchs to your search" : "No patient have register yet"}
                        </p>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                                    <tr>
                                        <th className="px-5 py-3.5 font-semibold">Patient ID</th>
                                        <th className="px-5 py-3.5 font-semibold">Patient Namd</th>
                                        <th className="px-5 py-3.5 font-semibold">Phone Number</th>
                                        <th className="px-5 py-3.5 font-semibold">Address</th>
                                        <th className="px-5 py-3.5 font-semibold">Account Status</th>
                                        {role === "admin" && (
                                            <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                                    {filteredPatients.map((patient) => (
                                        <tr key={patient.id} className="hover:bg-slate-800/40 transition-colors">
                                            {/* Patient Id */}
                                            <td className="px-5 py-3.5 font-mono text-emerald-400 text-xs font-semibold">
                                                {patient.patientId || "p-N/A"}
                                            </td>
                                            {/* Patient Name & Email */}
                                            <td className="px-5 py-3.5 font-medium text-white">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                                                        {patient.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-sm">{patient.name}</p>
                                                        <p className="text-[11px] text-slate-400 ">{patient.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Phone No */}
                                            <td className="px py-3.5">
                                                <div className="flex items-center gap-1.5 text-slate-300">
                                                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                                                    <span>{patient.phoneNumber}</span>
                                                </div>
                                            </td>

                                            {/* Address */}
                                            <td className="px-5 py-3.5 max-w-50 truncate text-slate-400">
                                                {patient.address || "-"}
                                            </td>

                                            {/* Status */}
                                            <td className="px-5 py-3.5">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                    Active Patient
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            {role === "admin" && (
                                                <td className="px-5 py-3.5 text-right">
                                                    <button
                                                        onClick={() => handleDeletePatient(patient.id, patient.name)}
                                                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                                                        title="Remove patient record"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

}

export default PatientPage;