import type { NextFunction, Request, Response } from "express"
import { BadRequestException } from "../exceptions"
import { ZodError, ZodType } from "zod"

type ValidationKey = keyof Request
type validationSchame = Partial<Record<ValidationKey , ZodType>>
export const validation = (schema:validationSchame )=>{
    
    return (req:Request , res:Response , next:NextFunction)=>{
        let validationErrors:{key:ValidationKey , error:ZodError["issues"]}[] = []
        for(const key of Object.keys(schema) as ValidationKey[] ){
            
            if(!schema[key]){
                continue
            }
            const value = schema[key].safeParse(req[key])
            
            if(value.success==false){
                validationErrors.push({key , error:value.error.issues})
            }
        }
        
        if(validationErrors.length > 0){
           throw new BadRequestException("validation Error" , validationErrors)
        }
        next()
    }
}