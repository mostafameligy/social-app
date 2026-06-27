import multer from "multer"
import os from "os";
import { MulterEnums } from "../../enums";
import fs  from "fs"

export const uploudFiles = ({storageKey= MulterEnums.diskStorage , folderPath = "general"}:{storageKey?:MulterEnums ,folderPath?:string})=>{
    
    const storage:multer.StorageEngine = storageKey == MulterEnums.diskStorage?  multer.diskStorage({
        destination(req , file , callback){
            let path = `upload/${folderPath}`;
            if(!fs.existsSync(path)){
                fs.mkdirSync(path , {recursive :true})
            }
            callback(null ,path);
        },
        filename(req , file , callback){
            const uniqueName = Date.now() + "-" + Math.floor(Math.random()*1e9)+"-"+file.originalname;
            callback(null , `${file.fieldname}-${uniqueName}`); 
        }

    }) : multer.memoryStorage()
    

    return multer({storage})
}