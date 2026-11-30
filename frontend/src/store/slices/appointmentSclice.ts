import appointmentService from "@/services/appointmentServices";
import type { Appointment, CreateAppointmentInput, UpdateAppointmentInput } from "@/types/appointment";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AppointmentState {
    appointments: Appointment[];
    loading: boolean;
    error: string | null;
}

const initialState: AppointmentState = {
    appointments: [],
    loading: false,
    error: null,
};

export const fetchAppointments = createAsyncThunk(
    "appointments/fetchAppointments",
    async (_, {rejectWithValue}) => {
        try{
            return await appointmentService.getAllAppointments();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch");
        }
    }
);

export const addAppointment = createAsyncThunk(
    "appointments/addAppointment",
    async(data: CreateAppointmentInput, {rejectWithValue}) => {
        try {
            const res = await appointmentService.createAppointment(data);
            return res.appointment;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Your Appointment failed");
        }
    }
);

export const updateAppointment = createAsyncThunk(
    "appointments/updateAppointmentStatus",
    async( {id, status} : {id: string, status: UpdateAppointmentInput}, {rejectWithValue}) => {
        try {
            if(!status.status){
                return rejectWithValue("Status is required");
            }
            const res = await appointmentService.updateStatus(id, status.status);
            return res.appointment;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to change status");
        }
    }
);
export const deletedAppointment = createAsyncThunk(
    "appointments/deleteAppointments",
    async( id: string, { rejectWithValue}) => {
        try {
            await appointmentService.deleteAppointment(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete");
        }
    }
);

export const appointmentSlice = createSlice({
    name: "appointments",
    initialState,
    reducers: {
        clearAppointmentError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchAppointments.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchAppointments.fulfilled, (state, action: PayloadAction<Appointment[]>) => {
            state.loading = false;
            state.appointments= action.payload;
        })
        .addCase(fetchAppointments.rejected, (state, action) => {
            state.loading = false;
            state.error= action.payload as string;
        })
        .addCase(addAppointment.fulfilled, (state, action: PayloadAction<Appointment>) => {
            state.appointments.unshift(action.payload);
        })
        .addCase(updateAppointment.fulfilled,(state, action: PayloadAction<Appointment>) => {
            const index = state.appointments.findIndex((a) => a.id === action.payload.id || a.appointmentId=== action.payload.appointmentId);
            if(index !== -1) {
                state.appointments[index] = action.payload;
            }
        })
        .addCase(deletedAppointment.fulfilled, (state, action: PayloadAction<string>) => {
            state.appointments = state.appointments.filter((e) => e.id ! == action.payload);
        });
    },
});

export const { clearAppointmentError } = appointmentSlice.actions;
export default appointmentSlice.reducer;