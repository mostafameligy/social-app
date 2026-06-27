import jwt, { JwtPayload } from "jsonwebtoken"
import { IUser } from "../interfaces";
import { env } from "../../config";
import { BadRequestException } from "../exceptions";
import { TokenAudince } from "../enums";

export class TokenService{
    constructor(){}

    createToken(user:any):{token:string , refreshToken:string}{
        let audience = undefined;
        let signture = undefined;
        let refreshSignture = undefined;

        switch(user.role){
            case "0":
                audience = TokenAudince.user;
                signture = env.userSignture
                refreshSignture = env.userRefreshSignture
                break;
            default:
                audience = TokenAudince.admin;
                signture = env.adminSignture;
                refreshSignture = env.adminRefreshSignture 
        }
        const token:string = jwt.sign({id:user.id}, signture , {audience , expiresIn : "1h"} );
        const refreshToken:string = jwt.sign({id:user.id} , refreshSignture , {audience , expiresIn:"1y"});
        return {token , refreshToken}
    }

    decodeToken(token:string):string |jwt.JwtPayload{
        const decodedtoken = jwt.decode(token) as JwtPayload;
        if(!decodedtoken){
            throw new BadRequestException("invalid token ")
        }
        let signture:string|undefined = undefined;
        switch(decodedtoken.aud){
            case TokenAudince.user:
                signture = env.userSignture
                break;
            case TokenAudince.admin:
                signture = env.adminSignture;
                break;
        }
        if(signture){
            const verifyedToken = jwt.verify(token , signture);
            return verifyedToken;
        }
          throw new BadRequestException("invalid signture key ")
        
    }

    decodeRefreshToken(token:string):string |jwt.JwtPayload {
        const decodedtoken = jwt.decode(token) as JwtPayload;
        if(!decodedtoken){
            throw new BadRequestException("invalid token")
        }
        let signture:string|undefined = undefined;
        switch(decodedtoken.aud){
            case TokenAudince.user:
                signture = env.userRefreshSignture
                break;
            case TokenAudince.admin:
                signture = env.adminRefreshSignture;
                break;
        }
        if(signture){
            const verifyedToken = jwt.verify(token , signture);
            return verifyedToken;
        }else{
             throw new BadRequestException("invalid signture key ") 
            }
        
    }

}

export const tokenService = new TokenService();