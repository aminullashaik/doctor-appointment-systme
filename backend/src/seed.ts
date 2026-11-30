import { AppDataSource } from "./dataSource";
import { User } from "./entity/User";
import bycrypt from "bcryptjs";

AppDataSource.initialize().then(async() => {
    console.log("Database Connected");

    const email = "aminulla21@gmail.com";
    const password = "Ameen@7862";
    const userRepository = AppDataSource.getRepository(User);
    const existingUser = await userRepository.findOneBy({ email: email});
    if (existingUser){
        throw new Error("Admin already created");
    }
    const hashedPassword = await bycrypt.hash(password, 10);

    const admin = new User();
    admin.email = email;
    admin.password = hashedPassword;
    await userRepository.save(admin);

    console.log("Admin Created Successfully");
    console.log(`email: ${email}`);

    process.exit(0);

}).catch(error => {
    console.error("Cant insert due to error", error);
    process.exit(1);
});