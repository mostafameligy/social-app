import { HydratedDocument } from "mongoose";
import { FileService, IUser, NotFoundException } from "../../common";
import { DbRepositery, userModel } from "../../DB";
import { env } from "../../config";



export class UserService {
    private userRepo :DbRepositery<IUser>
    private fileService :FileService
    
    constructor(){
        this.userRepo = new DbRepositery<IUser>(userModel)
        this.fileService = new FileService
    }

    async getUser(userId :string):Promise<HydratedDocument<IUser>>{
        const reslut = await this.userRepo.findById(userId);
        if(!reslut){
            throw new NotFoundException("user not found")
        }
        return reslut ;
    }

    async updateProfileImage(userId :string ,file:Express.Multer.File):Promise<HydratedDocument<IUser>>{
        const findUser = await this.userRepo.findById(userId);
        if(!findUser){
            throw new NotFoundException("user not found")
        }
        let imageLink = this.fileService.createImaegLink(file.filename)
        findUser.profileImage = imageLink
        findUser.save()
        return findUser ;
    }

    async getUserById(userId:string){
        const getUser = await this.userRepo.findById(userId);
        if(getUser){
            return getUser
        }
        throw new NotFoundException("user not found");
    }
}


export const userService = new UserService();