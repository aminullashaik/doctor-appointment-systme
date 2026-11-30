import doctorService from "@/services/doctorServices";
import type { CreateDoctorInput, Doctor, EditDoctorInput } from "@/types/doctor";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
interface DoctorSate {
    doctors: Doctor[];
    loading: boolean;
    error: string | null;
}

const initialState: DoctorSate = {
    doctors: [],
    loading: false,
    error: null,
};

export const fetchDoctors = createAsyncThunk(
    "doctors/fetchDoctors",
    // __ means this func no need to fecth any data
    async(__, {rejectWithValue}) => {
        try {
            return await doctorService.getAllDoctors();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch doctors");
        }
    }
);

export const addDoctor = createAsyncThunk(
    "doctors/addDoctor",
    async (data: CreateDoctorInput, { rejectWithValue}) => {
        try {
            const res = await doctorService.createDoctor(data);
            return res.doctor;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to add doctor");
        }
    }
);

export const updateDoctor =createAsyncThunk(
    "doctors/updateDoctor",
    async ({ id, data}: { id: string; data: EditDoctorInput}, {rejectWithValue}) => {
        try {
            const res = await doctorService.updateDoctor(id, data);
            return res.doctor;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update");
        }
    }
);

export const toggleDoctorStatus = createAsyncThunk(
    "doctors/toggleDoctorStatus",
    async(id: string, {rejectWithValue}) => {
        try {
            const res = await doctorService.toggleStatus(id);
            return res.doctor;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to toggle status");
        }
    }
);

export const deleteDoctor = createAsyncThunk(
    "doctors/deleteDoctor",
    async (id: string, {rejectWithValue}) => {
        try {
            await doctorService.deleteDoctor(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.reposne?.data?.message || "Failed to delete doctor");
        }
    }
);

export const doctorSlice = createSlice({
    name: "doctors",
    initialState,
    reducers: {
        clearDoctorError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchDoctors.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchDoctors.fulfilled, (state, action: PayloadAction<Doctor[]>) => {
            state.loading = false;
            state.doctors = action.payload;
        })
        .addCase(fetchDoctors.rejected, (state, action) => {
            state.loading = false;
            state.error= action.payload as string;
        })
        .addCase(addDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
            state.doctors.unshift(action.payload);
        })
        .addCase(updateDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
            const index = state.doctors.findIndex((d) => d.id === action.payload.id);
            if (index !== -1) {
                state.doctors[index] = action.payload; //Immer
            }
        })
        .addCase(toggleDoctorStatus.fulfilled, (state, action: PayloadAction<Doctor>) => {
            const index = state.doctors.findIndex((d)=> d.id === action.payload.id);
            if (index !== -1) {
                state.doctors[index] = action.payload;
            }
        })
        .addCase(deleteDoctor.fulfilled, (state, action: PayloadAction<string>) => {
            state.doctors = state.doctors.filter((d) => d.id !== action.payload);
        });
    },
});

export const { clearDoctorError } = doctorSlice.actions;
export default doctorSlice.reducer;