import { GenderEnums, ProviderEnums, RoleEnums } from "../enums";

export interface IUser {
    userName:string;
    fristName:string;
    lastName:string;
    email:string;
    phone?:string;
    confrimEmail:boolean;
    password:string;
    gender?:GenderEnums;
    role?:RoleEnums;
    provider?:ProviderEnums;
    createdAt?:Date;
    updatedAt?:Date;
    profileImage?:string|undefined
}