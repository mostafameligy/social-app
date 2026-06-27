import bcrypt from "bcrypt"
import { env } from "../../config"

export class Hash {
    constructor(){}
    async generateHash({text , salt=env.salt}:{text:string , salt?:string}):Promise<string>{
       return await bcrypt.hash(text , +salt);
    }

    async compareHash(text:string , hashedText:string):Promise<boolean>{
        return await bcrypt.compare(text , hashedText);
    }
}