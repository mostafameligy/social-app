import { env } from "../../config";

export class FileService{
    constructor(){}
    createImaegLink(fileName:string){
       let imageLink = `${env.baseUrl}upload/general/${fileName}`;
       return imageLink
    }


}

export const fileService = new FileService();