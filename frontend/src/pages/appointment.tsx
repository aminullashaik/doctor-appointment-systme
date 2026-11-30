import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/authContext";
import appointmentService from "@/services/appointmentServices";
import doctorService from "@/services/doctorServices";
import type { Appointment, AppointmentStatus, DoctorSlot } from "@/types/appointment";
import type { Doctor } from "@/types/doctor";
import { Calendar, Clock, Loader2, Plus, Search, Stethoscope, User, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import {toast} from "sonner";

export function AppointmentPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    // Booking Modals
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    const [selectedTime, setSelectedTime] = useState("");
    const [slots, setSlots] = useState<DoctorSlot[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [bookingSubmitting, setBookingSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [rescheduleId, setRescheduleId] = useState<string | null>(null);

    const { role, email, id } = useAuth();

    // Fetching doc and appointments
    const loadDate = async() => {
        try {
            setLoading(true);
            setError(null);
            const [aptsData, docData] = await Promise.all([
                appointmentService.getAllAppointments(),
                doctorService.getAllDoctors(),
            ]);
            setAppointments(aptsData);
            setDoctors(docData.filter((d) => d.isActive !== false));
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load appointments");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadDate();
    }, []);

    useEffect(() => {
        if (!selectedDoctorId || !selectedDate) {
            setSlots([]);
            return;
        }
        const fetchSlots = async () => {
            try {
                setSlotsLoading(true);
                const data = await appointmentService.getDoctorSlots(selectedDoctorId, selectedDate);
                setSlots(data);
            } catch (err) {
                console.error("Failed to load doctor slots", err);
            } finally {
                setSlotsLoading(false);
            }
        };
        fetchSlots();
    }, [selectedDoctorId, selectedDate]);

    // Filter by search & status
    const filteredAppointments = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return appointments.filter((apt) => {
            const docName = apt.doctor?.name?.toLowerCase() || "";
            const patName = apt.patient?.name?.toLowerCase() || "";
            const aptId = apt.appointmentId?.toLowerCase() || "";

            const matchesSearch = 
            docName.includes(term) || patName.includes(term) || aptId.includes(term);

            const matchesStatus =
            statusFilter === "all" || apt.status?.toLowerCase() === statusFilter.toLowerCase();

            return matchesSearch && matchesStatus;
        });
    }, [appointments, searchTerm, statusFilter]);

    // Update Status
    const handleStatusChange = async(id: string, newStatus: AppointmentStatus) => {
        if(!window.confirm(`Are you sure to mark appointment as ${newStatus}?`)) return;
        try {
            await appointmentService.updateStatus(id, newStatus);
            toast.success("Appointment status changed as ${newStatus}");
            loadDate();
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to update appointmnet");
        }
    };

    // Handle Booking Submission
    const handleCreateAppointmnet = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!selectedDoctorId || !selectedDate || !selectedTime) {
            setBookingError("Please select a doctor, data, and appointmnet time");
            return;
        }

        setBookingSubmitting(true);
        setBookingError(null);
        try {
            const fullDateTime = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
            if (rescheduleId) {
                await appointmentService.updateAppointment(rescheduleId, {
                    appointmentTime: fullDateTime,
                    status: "Reschedule",
                });
                toast.success("Appointment Rescheduled successfully");
            } else {
            await appointmentService.createAppointment({
                patientId: id,
                doctorId: selectedDoctorId,
                appointmentTime: fullDateTime,
            });
            toast.success("Created successfully");
        }

            setIsBookModalOpen(false);
            setRescheduleId(null);
            setSelectedTime("");
            loadDate();
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to book appointment");
            setBookingError(err.response?.data?.message || "Failed to book appointment");
        } finally {
            setBookingSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white-100 p-6 ml-44">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Calendar className="w-5 h-5"/>
                    </div>
                <div>
                <h1 className="text-xl font-bold text-white tracking-tight">Appointments</h1>
                <p className="text-xs text-slate-400">
                    {role === "patient"
                    ? "Manage your scheduled doctor consultations"
                    : role === "doctor"
                    ? "View and manage your patient appointments"
                    : "Hospital-wide appointment management"
                }
                
                </p>
                </div>
            </div>
            {/* Book Appointment Button */}
            {role === "patient" && (
                <Button
                onClick={() => setIsBookModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold h-9 px-4 flex items-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer"
                >
                    <Plus className="w-4 h-4"/> Book Appointment
                </Button>
            )}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-80 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <Input
                type="text"
                placeholder="Search By Doc,Patient or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-900 border-slate-800 text-white text-xs placeholder:text-slate-500 focus:border-emerald-500"
                />
            </div>
            {/* Status tab */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs w-full sm:w-auto overflow-x-auto">
            {["all", "active", "completed", "cancle"].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? "bg-emerald-600 text-white font-semibold shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Appointment Table */}
        {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400"/>
            <p className="text-sm">Loading appointment schedule...</p>
            </div>
        ) : error ? (
            <div className="p-6 text-center rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                {error}
                </div>
        ) : filteredAppointments.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400">
                <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2"/>
                <p className="text-sm font-semibold text-white">No appointments found</p>
                <p className="text-xs text-slate-500 mt-1">
                    {role === "patient"
                    ? "You have no upcoming consultations"
                    : "No appointments matched"
                    }
                </p>
            </div>
        ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                    <tr>
                        <th className="px-5 py-3.5 font-semibold">Appointmnet ID</th>
                        <th className="px-5 py-3.5 font-semibold">Doctor</th>
                        <th className="px-5 py-3.5 font-semibold">Patient</th>
                        <th className="px-5 py-3.5 font-semibold">Date & Time</th>
                        <th className="px-5 py-3.5 font-semibold">Status</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th> 
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredAppointments.map((apt) => {
                    const aptDate = apt.appointmentTime ? new Date(apt.appointmentTime) : null;
                    const formattedDate = aptDate
                      ? aptDate.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "N/A";
                    const formattedTime = aptDate
                      ? aptDate.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "N/A";

                      return (
                        <tr key={apt.id} className="hover:bg-slate-800/40 transition-colors">
                            {/* ID */}
                            <td className="px-5 py-3.5 font-mono text-emerald-400 font-semibold">
                                {apt.appointmentId || "A-N/A"}
                            </td>

                            {/* Doctor */}
                            <td className="px-5 py-3.5">
                                <Stethoscope className="w-4 h-4 text-emerald-400 shrink-0"/>
                                <div>
                                    <p className="font-semibold text-white">
                                        Dr. {apt.doctor?.name || "Doctor"}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        {apt.doctor?.specialization}
                                    </p>
                                </div>
                            </td>

                            {/* Patient */}
                            <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-slate-400 shrink-0"/>
                                    <div>
                                        <p className="font-semibold text-white">
                                            {apt.patient?.name || "patient"}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            {apt.patient?.phoneNumber || apt.patient?.email}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            {/* Date & Time */}
                            <td className="px-5 py-3.5">
                                <div className="flex items-center gap-1.5 text-slate-200">
                                    <Clock className="w-3.5 h-3.5 text-slate-400"/>
                                    <span>
                                        {formattedDate} {" "}
                                        <strong className="text-emerald-400">{formattedTime}</strong>
                                    </span>
                                </div>
                            </td>

                            {/* Status Badge */}
                            <td className="px-5 py-3.5">
                                <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                    {
                                        Active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                                        Confirmed:"bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                                        Completed: "bg-teal-500/10 text-teal-400 border-teal-500/20",
                                        Pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                                        Reschedule: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                                        Cancle: "bg-rose-500/10 text-rose-400 border-rose-500/20",
                                        Inactive: "bg-rose-500/10 text-rose-400 border-rose-500/20",
                                    }[apt.status] || "bg-slate-800 text-slate-400 border-slate-700"
                                }`}
                                    >
                                        {apt.status}
                                    </span>
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-3.5 text-right space-x-2">
                                {/* To cancle  */}
                                {role === "patient" && (apt.status === "Active" || apt.status === "Pending" || apt.status === "Confirmed" || apt.status === "Reschedule") && (
                                    <button
                                    onClick={() => handleStatusChange(apt.id, "Cancle")}
                                    className="px-2.5 py-1 text-xs text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
                                    >
                                        Cancle
                                    </button>
                                )}
                                {/* Reschedule */}
                                {(apt.status === "Active" || apt.status === "Pending" || apt.status === "Confirmed"
                                    || apt.status === "Reschedule") && (
                                        <button
                                        onClick={() => {
                                            setRescheduleId(apt.id);
                                            setSelectedDoctorId(apt.doctor?.id || apt.doctor?.doctorId || "");
                                            setSelectedDate(new Date(apt.appointmentTime).toISOString().split("T")[0]);
                                            setSelectedTime("");
                                            setIsBookModalOpen(true);
                                        }}
                                        className="px-2.5 py-1 text-xs text-amber-400 hover:bg-amber-500/10 border border-amber-500/20 rounded-lg transition-colors cursor-pointer">
                                            Reschedule
                                        </button>
                                    )
                                    }

                                {/* Doctor / Admin : Com or canc  */}
                                {(role === "doctor" || role === "admin") && 
                                <select
                                value={apt.status}
                                onChange={(e) => handleStatusChange(apt.id, e.target.value as AppointmentStatus)}
                                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 cursor-pointer
                                hover:border-emerald-500 focus:outline-none focus: ring-1 focus:ring-emerald-500 transition-colors" >
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancle">Cancle</option>
                                </select>
                                }
                            </td>
                        </tr>
                      );
                    })}
                    </tbody>
                </table>
            </div>
            </div>
        )}

        {/* Book Consultation Modal */}
        {isBookModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
                <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-100">

                    <button
                    onClick={() => {
                        setIsBookModalOpen(false);
                        setRescheduleId(null);
                    
                    }}
                    className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5"/>
                    </button>

                    <div className="mb-4">
                        <h3 className="text-base font-bold text-white">{rescheduleId? "Reschedule Consultation": "Book Doctor Consultation"}</h3>
                        <p className="text-xs text-slate-400">{rescheduleId ? "Pick a new date and available slot" : "Choose doctor, date, Time"}</p>
                    </div>

                    {bookingError && (
                        <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                            {bookingError}
                        </div>
                    )}

                    <form onSubmit={handleCreateAppointmnet} className="space-y-4">
                        {/* Doctor */}
                        <div>
                            <Label className="text-xs text-slate-300">Choose specialist</Label>
                            <select
                            id="selectDoc"
                            value={selectedDoctorId}
                            onChange={(e) => setSelectedDoctorId(e.target.value)}
                            required
                            className="w-full h-10 px-3 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white mt-1 cursor-pointer"
                            >
                                <option value="" disabled>Select Doctor</option>
                                {doctors.map((d) => (
                                    <option key={d.doctorId || d.id} value={d.doctorId || d.id}>
                                        Dr. {d.name} ({ d.specialization})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Patient */}
                        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1 ">                        <Label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Patient
                        </Label>
                            {/* email */}
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                                {(email || "p").charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-white truncate">{email}</p>
                                    <p className="text-[10px] text-emerald-400 font-medium">Verified Patient</p>
                                </div>
                            </div>
                        </div>
                        {/* Date Picker */}
                        <div>
                            <Label className="text-xs text-slate-300">Appointment Date</Label>
                            <Input
                            type="date"
                            required
                            min={new Date().toISOString().split("T")[0]}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="h-10 bg-slate-800 border-slate-700 text-white text-xs mt-1"
                            />
                        </div>

                        {/* Time Picker */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs text-slate-300">Select Your Slot</Label>
                                <div className="flex items-center gap-3 text-[10px]">
                                    <span className="flex items-center gap-1 text-emerald-400">
                                        <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700"></span> Open
                                    </span>
                                    <span className="flex items-center gap-1 text-slate-500">
                                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700"></span> Booked
                                    </span> 
                                </div>
                            </div>

                            {!selectedDoctorId ? (
                                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-center text-xs text-slate-400">
                                    Please choose doctor to see timings.
                                </div>
                            ) : slotsLoading ? (
                                <div className="flex items-center justify-center p-6 text-slate-400 gap-2 text-xs">
                                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400"/>
                                    Loading slots...
                                </div>
                            ) : slots.length === 0 ? (
                                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-center text-xs text-slate-400">
                                    No slots scheduled for this date.
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-44 overflow-y-auto pr-1">
                                    {/* Morning shift */}
                                    <div>
                                    <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Morning Session</p>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {slots.filter((s) => s.session === "Morning").map(slot => (
                                            <button
                                            key={slot.time24}
                                            type="button"
                                            disabled={slot.isBooked}
                                            onClick={() => setSelectedTime(slot.time24)}
                                            className={`py-2 px-2 rounded-lg text-[11px] font-medium border transition-all text-center cursor-pointer ${
                                                slot.isBooked
                                                ? "bg-slate-800/50 border-slate-800 text-slate-500 line-through cursor-not-allowed"
                                                : selectedTime === slot.time24
                                                ? "bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-950 font-bold ring-2 ring-emerald-400"
                                                : "bg-emerald-500 border-emerald-500/30 text-emerald-100 hover:bg-emerald-500/20"
                                            }`}
                                            >
                                                {slot.label}
                                            </button>
                                        ))}
                                    </div>
                                    </div>
                                    {/* Evening shift */}
                                    <div>
                                    <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Evening Session</p>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {slots.filter((s) => s.session === "Evening").map(slot => (
                                            <button
                                            key={slot.time24}
                                            type="button"
                                            disabled={slot.isBooked}
                                            onClick={() => setSelectedTime(slot.time24)}
                                            className={`py-2 px-2 rounded-lg text-[11px] font-medium border transition-all text-center cursor-pointer ${
                                                slot.isBooked
                                                ? "bg-slate-800/50 border-slate-800 text-slate-500 line-through cursor-not-allowed"
                                                : selectedTime === slot.time24
                                                ? "bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-950 font-bold ring-2 ring-emerald-400"
                                                : "bg-emerald-500 border-emerald-500/30 text-emerald-100 hover:bg-emerald-500/20"
                                            }`}
                                            >
                                                {slot.label}
                                            </button>
                                        ))}
                                    </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Submit */}
                        <Button
                        type="submit"
                        disabled={bookingSubmitting || !selectedTime}
                        className="w-full h-10 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold mt-4 shadow-lg shadow-emerald-950/40 cursor-pointer"
                        >
                            {bookingSubmitting ? (
                                <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2"/> Booking...
                                </>
                            ) : rescheduleId ? (
                                "Confirm Reschedule"
                            ) : (
                                "Confirm Appointmnet"
                            )}
                        </Button>
                    </form>
                </div>
            </div>
        )}
        </div>
        </div>

    );
}
export default AppointmentPage;