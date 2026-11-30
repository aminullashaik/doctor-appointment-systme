import doctorService from "@/services/doctorServices";
import { useAuth } from "../context/authContext";
import type { CreateDoctorInput, Doctor } from "@/types/doctor";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Calendar, Filter, Loader2, LogIn, LogOut, Mail, MapPin, Phone, Plus, Search, Stethoscope, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DoctorPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    //Search and filter
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSpec, setSelectedSpec] = useState("all");

    //Admin and doctors
    const [isAddModalOpen, setIsAddModalOpne] = useState(false);
    useEffect(()=> {
        if(isAddModalOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset;'
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isAddModalOpen]);
    const [submitting, setSubmitting] = useState(false);
    const [newDoctor, setNewDoctor] = useState<CreateDoctorInput>({
        name: "",
        phoneNumber: "",
        email: "",
        password: "",
        specialization: "",
        experience: "",
        about: "",
        address: "",
        isActive: true
    });

//Auth context
const {isAuthenticated, role, email, logout} = useAuth();
const navigate = useNavigate();

//Fetch doctors on component mount
useEffect(() => {
    loadDoctors();
}, []);

const loadDoctors = async () => {
    try {
        setLoading(true);
        const data = await doctorService.getAllDoctors();
        setDoctors(data);
    } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load doctors");
    } finally {
        setLoading(false);
    }
};

//Filter by name and spec
const filteredDoctors = useMemo(() => {
    return [...doctors]
    .filter((doc) => {
        const term = searchTerm.toLowerCase();
        const matchedSearch = 
        (doc.name.toLowerCase().includes(term)) ||
        (doc.specialization.toLowerCase().includes(term));
    const matchesSpec = selectedSpec === "all" ||
    doc.specialization?.toLowerCase() === selectedSpec.toLowerCase();
    return matchedSearch && matchesSpec;
    })
},[doctors, searchTerm]);

//Extract unique spec for dropdown
const specialization = [ "all",
    ...Array.from(new Set(doctors.map((d) => d.specialization).filter(Boolean)))
];

// Handle Appointments
const handleBookClick = (doctor: Doctor) => {
    if(!isAuthenticated) {
        navigate("/login");
    } else if (role !== "patient") {
        alert("Only patients can book appointments. You are" + role);
    } else {
        navigate(`/appointments?doctorId=${doctor.doctorId || doctor.id}`);

    }
};

//Handel Admin add Doctors
const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
        await doctorService.createDoctor(newDoctor);
        setIsAddModalOpne(false);
        //helps to reset the form
        setNewDoctor({
            name: "",
            phoneNumber: "",
            email: "",
            password: "",
            specialization: "",
            experience: "",
            about: "",
            address: "",
            isActive: true
        });
        //Refresh the list
        loadDoctors();
    } catch(err: any) {
        alert(err.response?.data?.message || "Failed to create Doc");
    } finally {
        setSubmitting(false);
    }
};

//Delete Doc 
const handleDeleteDoctor = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure to deactivate ${name}?`)) return;
    try {
        await doctorService.deleteDoctor(id);
        loadDoctors();
    } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete the doc");
    }
};

return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col ml-44">

        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-md border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Stethoscope className="w-5 h-5"/>
            </div>
            <div>
                <h1 className="text-xs font-bold text-white tracking-tight leading-none">HealthCare Portal</h1>
                <span className="text-xs text-slate-400">Specialist Doctors</span>
            </div>
            </div>

            {/* Right Header Navigate & Actions */}
            <div className="flex items-center gap-3">
                {/* Admin onlys */}
                {role === "admin" && (
                    <Button
                    onClick={() => setIsAddModalOpne(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold h-9 px-3.5 flex items-center gap-1.5 shadow-sm"
                    >
                        <Plus className="w-4 h-4"/> Add Doctors
                    </Button>
                )}

                {isAuthenticated ? (
                    <div className="flex items-center gap-3">
                        <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full font-medium">
                        {role} ({email})
                        </span>
                        <button
                        onClick={logout}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5"/> LogOut
                        </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button
                            variant="outline"
                            onClick={() => navigate("/login")}
                            className="h-9 text-xs border-slate-700 text-slate-900 hover:bg-slate-300"
                            >
                                <LogIn className="w-3.5 h-3.5 mr-1"/> Sign In
                            </Button>
                            <Button
                            onClick={() => navigate("/signup")}
                            className="h-9 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                            >
                                <UserPlus className="w-3.5 h-3.5 mr-1"/> Register
                            </Button>
                        </div>

                    )}
            </div>
        </header>

        {/* Search Banner */}
        <div className="bg-slate-900 border-b border-slate-800 py-5 px-3">
            <div className="max-w-2xl mx-auto text-center space-y-3">
                <h2 className="text-2xl font-extrabold text-white tracking-tight">
                    Find & Consult with Top Doctors
                </h2>
                <p className="text-sm text-slate-400 max-w-xl mx-auto">
                    Search Your Doctor by specialization or name and Schedule your appointment.
                </p>
                {/* Search & Filter*/}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 max-w-2xl mx-auto mt-6">
                    {/* Name Input */}
                    <div className="sm:col-span-7 relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                        <Input
                        type="text"
                        value={searchTerm}
                        onChange={(e)=> setSearchTerm(e.target.value)}
                        placeholder="Search doctor by name"
                        className="w-full h-11 pl-9 pr-3 rounded-xl bg-slate-800 border-slate-700 text-white text-sm placeholder:text-slate-500 focus:border-emerald-500"
                        />
                    </div>

                    {/* Spec select */}
                    <div className="sm:col-span-5 relative">
                        <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
                        <select
                        value={selectedSpec}
                        onChange={(e) => setSelectedSpec(e.target.value)}
                        className="w-full h-11 pl-9 pr-8 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500 capitalize appearance-none cursor-pointer"
                        >
                            {specialization.map((spec) => (
                                <option key={spec} value={spec} className="bg-slate-900 text-white capitalize">
                                    {spec === "all" ? "All specializations" : spec}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

        </div>

        {/* Doctor Grid Content */}
        <main className="flex-1 max-w-6xl mx-auto w-full p-6">
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3"/>
                    <p className="text-sm">Loading doctors...</p>
                </div>
            ) : error ? (
                <div className="p-4 rounded-b-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm text-center">
                    {error}
                </div>
            ) : filteredDoctors.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl">
                    <Stethoscope className="w-10 h-10 text-slate-600 mx-auto mb-2"/>
                    <h3 className="text-base font-semibold text-white"> No Doctor Found</h3>
                    <p className="text-xs text-slate-400 mt-1">Recheck the spelling or name.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredDoctors.map((doc) => (
                        <div
                        key={doc.id}
                        className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 flex flex-col justify-between shadow-lg transition-all group"
                        >
                            <div>
                                {/* Avatar & Badge */}
                                <div className="flex items-start justify-between gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-b-xl bg-emerald-500/10 border border-emerald-400 flex items-center justify-center font-bold text-lg">
                                    {doc.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 capitalize">
                                        {doc.specialization}
                                        </span>
                                        {role === "admin" && (
                                            <button
                                            onClick={()=> handleDeleteDoctor(doc.id, doc.name)}
                                            className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                                            title="Deactivate Doctor"
                                            >
                                                <Trash2 className="w-4 h-4"/>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Doc details */}
                                <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                                    {doc.name}
                                </h3>
                                <span className="text-xs text-slate-500 font-mono block mt-0.5">
                                    ID: {doc.doctorId}
                                </span>

                                {/* Exp & About */}
                                {doc.experience && (
                                    <div className="flex items-center gap-1.5 text-xs text-emerald-400/90 mt-2 font-medium">
                                        <Briefcase className="w-3.5 h-3.5"/>
                                        <span>{doc.experience} Experience</span>                      
                                    </div>
                                )}
                                {doc.about && (
                                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                                        {doc.about}
                                    </p>
                                )}

                                {/* Contact & Location */}
                                <div className="mt-4 space-y-1.5 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                                <div className="flex items-center gap-2">
                                    <Mail className="w-3.5 h-3.5 text-slate-500"/>
                                    <span className="truncate">{doc.email}</span>
                                </div>
                                {doc.phoneNumber && (
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-3.5 h-3.5 text-slate-500"/>
                                        <span>{doc.phoneNumber}</span>
                                    </div>
                                )}
                                {doc.address && (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-3.5 h-3.5 text-slate-500"/>
                                        <span className="truncate">{doc.address}</span>
                                    </div>
                                )}
                                </div>
                            </div>

                            {/* Book Appointment Button */}
                            <Button
                            onClick={() => handleBookClick(doc)}
                            className="w-full mt-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-b-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-950 transition-all cursor-pointer"
                            >
                                <Calendar className="w-3.5 h-3.5"/> Book Appointment
                            </Button>
                            </div>
                    ))}
                    
                </div>
            )}
        </main>


        {/* Add Doctors */}
        {isAddModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-400"/> Add New Doctor
                        </h3>
                        <button
                        onClick={()=> setIsAddModalOpne(false)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleCreateDoctor} className="space-y-3.5">
                        {/* Name */}
                        <div>
                            <Label className="text-xs text-slate-300">Doctor Full Name</Label>
                            <Input 
                            value={newDoctor.name}
                            onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value})}
                            required
                            className="bg-slate-800 border-slate-700 text-white text-xs"
                            />
                        </div>
                         {/* Email */}
                            <div>
                                    <Label className="text-xs text-slate-300">Email Address</Label>
                                    <Input
                                    type="email"
                                    value={newDoctor.email}
                                    onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })}
                                    placeholder="doctor@hospital.com"
                                    required
                                    className="bg-slate-800 border-slate-700 text-white text-xs"
                                    />
                            </div>


                            {/* Pass && PhNo */}
                        <div className="grid grid-cols-2 gap-3">
                        {/* Password */}
                        <div>
                            <Label className="text-xs text-slate-300">Password</Label>
                            <Input
                            type="password"
                            value={newDoctor.password}
                            onChange={(e) => setNewDoctor({ ...newDoctor, password: e.target.value })}
                            placeholder="*******"
                            required
                            className="bg-slate-800 border-slate-700 text-white text-xs"
                            />
                        </div>
                        <div>
                        {/* PhoneNumber */}
                            <Label className="text-xs text-slate-300">Phone Number</Label>
                            <Input
                            type="tel"
                            value={newDoctor.phoneNumber}
                            onChange={(e) => setNewDoctor({ ...newDoctor, phoneNumber: e.target.value})}
                            placeholder="7981775691"
                            required
                            className="bg-slate-800 border-slate-700 text-white text-xs"
                            />
                        </div>
                        </div>


                        {/* Specialization && Expe*/}
                        <div className="grid grid-cols-2 gap-3">
                            {/* Specialization */}
                            <div>
                                <Label className="text-xs text-slate-300">Specialization</Label>
                                <Input
                                value={newDoctor.specialization}
                                onChange={(e) => setNewDoctor({ ...newDoctor, specialization: e.target.value})}
                                placeholder=""
                                required
                                className="bg-slate-800 border-slate-700 text-white text-xs"
                                />
                            </div>
                            {/* Exprerience */}
                        <div>
                            <Label className="text-xs text-slate-300">Experience</Label>
                            <Input
                            value={newDoctor.experience || ""}
                            onChange={(e)=> setNewDoctor({ ...newDoctor, experience: e.target.value})}
                            placeholder=""
                            className="bg-slate-800 border-slate-700 text-white text-xs"
                            />
                        </div>
                        </div>
                        {/* Address */}
                        <div>
                        <Label className="text-xs text-slate-300">Clinic / Cabin No :</Label>
                        <Input
                        value={newDoctor.address || ""}
                        onChange={(e) => setNewDoctor({ ...newDoctor,address: e.target.value})}
                        placeholder="Room No: , Block: "
                        className="bg-slate-800 border-slate-700 text-white text-xs"
                        />
                        </div>
                        {/* About */}
                        <div>
                            <Label className="text-xs text-slate-300">About Doctor</Label>
                            <textarea
                            value={newDoctor.about || ""}
                            onChange={(e) => setNewDoctor({ ...newDoctor, about: e.target.value})}
                            placeholder="previous experience and medical background"
                            rows={3}
                            className="w-full rounded-b-md bg-slate-800 border border-slate-700 text-white text-xs p-2.5 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                            <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddModalOpne(false)}
                            className="border-slate-700 text-slate-700 text-xs"
                            >
                                Cancle
                            </Button>
                            <Button
                            type="submit"
                            disabled={submitting}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                            >
                                {submitting ? "Saving Doctor..." : "Register Doctor"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
    
);

}

export default DoctorPage;