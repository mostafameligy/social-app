import type{ Response } from "express"

interface ISucess {
    res:Response,
    status?:number,
    message?:string,
    data?:unknown
}


export class SucessResponse {
    constructor(){}

    message = ({res , status = 200 , message = "sucess" , data}:ISucess):void=>{
    res.status(status).json({
        message,
        data
    })
}
}
