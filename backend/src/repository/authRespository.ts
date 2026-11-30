import { AppDataSource } from "../dataSource"
import { User } from "../entity/User"

export const authRepository = {
    findUserByEmail : async (email : string) => {
        return await AppDataSource.getRepository(User).findOneBy({email});
    },
    saveUser : async(user: User) => {
        return await AppDataSource.getRepository(User).save(user);
    }
};