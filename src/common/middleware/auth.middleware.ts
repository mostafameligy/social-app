import { NextFunction, Request, Response } from "express";
import { BadRequestException } from "../exceptions";
import { redisServices, RedisServices, tokenService, TokenService } from "../services";
import { JwtPayload } from "jsonwebtoken";


declare global{
    namespace Express{
        interface Request{               
        token :string
        decodedData :JwtPayload
        userId :string
        }
    }
}
export class AuthMiddleWare{
    private tokenService:TokenService
    private redisService:RedisServices
    constructor(){
        this.tokenService = tokenService
        this.redisService = redisServices
    }

    auth = async(req:Request, res:Response, next:NextFunction)=>{
    let { authorization } = req.headers;
    if (!authorization) {
        return new BadRequestException("un authorized" );
    }
    let [flag, token] = authorization.split(" ");
    if(!flag || !token){
        return new BadRequestException("un authorized" );

    }
    switch(flag){   
        case"Basic":
            const basicData = Buffer.from(token , "base64").toString();
            let [email, password] = basicData.split(":");
            console.log("from basic token" , email ," , ", password);
            break;
        case "Bearer":
            const decodedData = this.tokenService.decodeToken(token) as JwtPayload;
            const revokeTokenKey = this.redisService.creatRevokeKey({userId : decodedData.id , token : token })
            const revokeToken = await this.redisService.get(revokeTokenKey);
            if(revokeToken){
                throw new BadRequestException("your are loged out login again please")
            }
            req.token = token
            req.decodedData = decodedData;
            req.userId = decodedData.id;
            next();

            break;
    }
    
    };

}
export const authMiddleWare = new AuthMiddleWare();