import {DataSource} from "typeorm";
import { Doctor} from "./entity/Doctor";
import { Patient } from "./entity/Patient";
import { Appointment } from "./entity/Appointment";
import { User } from "./entity/User";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: "localhost",
    port: 5432,
    username: "postgres",
    password: "7862",
    database: "hospital-appointment-db",
    synchronize: true,
    logging: true,
    entities: [ Doctor,
        Patient,
        Appointment,
        User
    ],

})
