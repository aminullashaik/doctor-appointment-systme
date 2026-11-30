import { configureStore} from "@reduxjs/toolkit";
import authReducer from "./slices/authSclice";
import doctorReducer from "./slices/doctorSclice";
import patientReducer from "./slices/patientSclice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        doctor: doctorReducer,
        patient: patientReducer,
    },

});

