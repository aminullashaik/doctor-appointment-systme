import patientService from "@/services/patientServices";
import type { CreatePatientInput, EditPatientInput, Patient } from "@/types/patient";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface PatientState {
    patients: Patient[];
    loading: boolean;
    error: string | null;
}

const initialState: PatientState = {
    patients: [],
    loading: false,
    error : null,
};

export const fetchPatients = createAsyncThunk(
    "patients/fetchPatients",
    async (__, {rejectWithValue}) => {
        try {
            return await patientService.getAllPatients();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch");
        }
    }
);

export const addPatient = createAsyncThunk(
    "patients/addPatient",
    async(data: CreatePatientInput, {rejectWithValue}) => {
        try {
            const res = await patientService.createPatient(data);
            return res.patient;
        } catch(error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to create");
        }
    }
);

export const updatePatient = createAsyncThunk(
    "patients/updatePatient",
    async({id, data}: {id: string, data: EditPatientInput}, {rejectWithValue}) => {
        try {
            const res =await patientService.updatePatient(id, data);
            return res.patient;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update");
        }

    }
);

export const deletePatient = createAsyncThunk(
    "patients/deletePatient",
    async(id: string, {rejectWithValue}) => {
        try {
            await patientService.deletePatient(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete");
        }
    }
);

export const patientSlice = createSlice ({
    name: "patient",
    initialState,
    reducers: {
        clearPatientError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchPatients.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchPatients.fulfilled, (state, action: PayloadAction<Patient[]>) => {
            state.loading = true;
            state.patients = action.payload;
        })
        .addCase(fetchPatients.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        })
        .addCase(addPatient.fulfilled, (state, action: PayloadAction<Patient>) => {
            state.patients.unshift(action.payload);
        })
        .addCase(updatePatient.fulfilled, (state, action: PayloadAction<Patient>) => {
            const index = state.patients.findIndex((p) => p.id ===action.payload.id);
            if (index !== -1) {
                state.patients[index] = action.payload; //Immer
            }
        })
        .addCase(deletePatient.fulfilled,(state, action: PayloadAction<string>) => {
            state.patients = state.patients.filter((p) => p.id !== action.payload);
        });
    },
});

export const { clearPatientError } = patientSlice.actions;
export default patientSlice.reducer;