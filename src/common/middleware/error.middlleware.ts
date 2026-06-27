import type {Request ,Response , NextFunction} from"express"
export const glopalHandelingError= (err:any, req:Request , res:Response , next:NextFunction)=>{
    res.status(err.status||400).json({
        message :err.message,
        cause:err.cause,
        stack: err.stack,
        status:err.status,
    })
}