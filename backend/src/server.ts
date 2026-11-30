import express from "express";
import { AppDataSource} from "./dataSource";
import authRoutes from "./routes/authRoutes";
import doctorRoutes from "./routes/doctorRoutes";
import patientRoutes from "./routes/patientRoutes";
import appointmentRoutes from "./routes/appointmentRoutes";
import cors from "cors";

const app = express();
const PORT = 4000;
app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes); 
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/appointments",appointmentRoutes);

AppDataSource.initialize().then(() => {
app.get("/", ( {}, res: any) => {
    res.send("Connected Sucessfully");
});


app.listen( PORT, () => {
    console.log(`Server is running of ${PORT}`);
});
});
