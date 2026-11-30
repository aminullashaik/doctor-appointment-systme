import { appointmentRepository } from "../repository/appointmentRepository";
import { doctorRepository } from "../repository/doctorRepository"
import { patientRepository } from "../repository/patientRepository";


export const appointmentService = {
    createAppointment: async(data : {doctorId: string, patientId: string, status?: string, appointmentTime: Date}) => {

        const doctor =await doctorRepository.findDoctorById(data.doctorId)
        if (!doctor) {
            throw new Error("Doctor not found");
        }
        if (!doctor.isActive){
            throw new Error("Doctor is not active");
        }
        const patient =await patientRepository.findPatientById(data.patientId)
        if(!patient){
            throw new Error("Patient not found");
        }
        // existing appointments
        const existingAppointment = await appointmentRepository.findExistingAppointment(doctor.doctorId,patient.patientId);
        if(existingAppointment){
            throw new Error("Already we have appointment");
        }
        // Patient cant book 2doc in same tym
        const timeConflict = await appointmentRepository.findPatientTimeCollision(patient.patientId, data.appointmentTime);
        if(timeConflict){
            const doctorName = timeConflict.doctor?.name ? `Dr. ${timeConflict.doctor.name}` : "another doctor";
            throw new Error(`Alreday have an appointmnet with ${doctorName}`);
        }
        // doc dont have dual booking at same tym
        const slotTaken = await appointmentRepository.findDoctorSlotTaken(doctor.doctorId, data.appointmentTime);
        if(slotTaken) {
            throw new Error("This slot already booked");
        }
        const count = await appointmentRepository.countAppointments();
        const appointmentId = `A-${String(count+1).padStart(3, '0')}`;
        return await appointmentRepository.createAppointments({ appointmentId, doctor,patient, 
            status: data.status || "Active", appointmentTime: data.appointmentTime});
    },

    getAllAppointments: async (user: any) => {
        if( user && user.role === "doctor" && user.doctorId){
        return await appointmentRepository.findAppointmentsByDoctor(user.doctorId);
        }
        if(user && user.role === "patient" && user.patientId){
            return await appointmentRepository.findAppointmentByPatient(user.patientId);
        }
        return await appointmentRepository.findAllAppointments();
    },

    getAppointmentById: async (id: string) => {
        const appointment = await appointmentRepository.findAppointmentById(id);
        if(!appointment){
            throw new Error("Appointment not found")
        }
        return appointment;
    },

    //Slot
    getDoctorSlots: async(doctorId: string, dateString: string) => {
        const bookings = await appointmentRepository.findDoctorAppointmentsByDate(doctorId,dateString);
        const bookedTimes = new Set<string>();
        bookings.forEach((apt) => {
            if(apt.appointmentTime) {
                const date = new Date(apt.appointmentTime);
                const h = String(date.getHours()).padStart(2, "0");
                const m = String(date.getMinutes()).padStart(2, "0");
                bookedTimes.add(`${h}:${m}`)
            }
        });
        const generateSlots = (startHour: number, endHour: number, session: "Morning"| "Evening") => {
            const list = [];
            for(let hour = startHour; hour < endHour; hour++) {
                for (let min = 0; min<60; min += 15) {
                    const nextMin = min +15;
                    const nextHour = nextMin === 60 ? hour +1 : hour;
                    const endM = nextMin === 60 ? 0 : nextMin;
                    const startH = String(hour).padStart(2, "0");
                    const startM = String(min).padStart(2, "0");
                    const endMStr = String(endM).padStart(2, "0");
                    const time24 = `${startH}:${startM}`;
                    const startH12 = hour >12 ? hour - 12 : hour;
                    const endH12 = nextHour > 12 ? nextHour- 12 : nextHour;
                    const startAmPm = hour >= 12 ? "PM" : "AM";
                    const endAmPm = nextHour >= 12 ? "PM" : "AM";

                                // single appointment start time - end time
                    const label = `${startH12}:${startM} ${startAmPm} - ${endH12}:${endMStr} ${endAmPm}`;
                    list.push({
                        time24, label, session,
                        isBooked: bookedTimes.has(time24) // true or fals
                    });
                }
            }
            return list;
        };
        const morningShift = generateSlots(9, 14, "Morning");
        const eveningShift = generateSlots(16, 19, "Evening");
        return [...morningShift, ...eveningShift];

    },

        updateAppointment: async (id: string, data: { status?: string; appointmentTime?: Date | string }) => {
        const appointment = await appointmentService.getAppointmentById(id);
        const updateData: any = {};

        if (data.status) {
            const allowedStatus = ["Pending","Active", "Confirmed","Reschedule","Cancle","Completed", "Inactive"];
            if (!allowedStatus.includes(data.status)) {
                throw new Error(`Invalid status. Allowed status are: ${allowedStatus.join(", ")}`);
            }
            updateData.status = data.status;
        }

        if (data.appointmentTime) {
            const newTime = new Date(data.appointmentTime);
            // Verify doctor slot isn't already booked
            const slotTaken = await appointmentRepository.findDoctorSlotTaken(appointment.doctor.doctorId, newTime);
            if (slotTaken && slotTaken.id !== appointment.id) {
                throw new Error("This slot is already booked for this doctor");
            }
            updateData.appointmentTime = newTime;
            updateData.status = data.status || "Reschedule";
        }

        await appointmentRepository.updateAppointment(appointment.id, updateData);
        return await appointmentService.getAppointmentById(id);
    },


    deleteAppointment: async (id: string) => {
        const appointment = await appointmentService.getAppointmentById(id);
        const result = await appointmentRepository.deleteAppointment(appointment.id);
        if(!result.affected){
            throw new Error("Cant delete Appointment")
        }
        return result;
    }
};