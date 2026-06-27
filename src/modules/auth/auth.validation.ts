import { z} from "zod";


export const signupSchame = {
    body:z.strictObject({
        userName:z.string().min(2, {error:"min length is 2 charcter"}).max(20 , {error:"max length is 20 charcter"}),
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
        password : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
        confrimPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
        profileImage:z.string().optional()
    }).superRefine((data, ctx)=>{
        if(data.confrimPassword != data.password){
            ctx.addIssue({code:"custom" , message:"password not match confrimPassword"})
        }
    }),
}

export const loginSchame = {
    body:z.strictObject({
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
        password : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
    }),
}
export const verifySchame = {
    body:z.strictObject({
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
        otp:z.string({error:"otp is requried"}).min(4).max(10)
    })
}


export const changePasswordSchame = {
    body:z.strictObject({
        oldPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
        newPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
        confrimNewPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
    }).superRefine((data, ctx)=>{
        if(data.confrimNewPassword != data.newPassword){
            ctx.addIssue({code:"custom" , message:"newPassword not match confrimNewPassword"})
        }
    }),
}
export const resetPasswordSchame = {
    body:z.strictObject({
        otp:z.string({error:"otp is requried"}).min(4).max(10),
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
        newPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
        confrimNewPassword : z.string().min(5,{error:"min length is 5 charcter"}).max(30, {error:"max length is 30 charcter"}),
    }).superRefine((data, ctx)=>{
        if(data.confrimNewPassword != data.newPassword){
            ctx.addIssue({code:"custom" , message:"newPassword not match confrimNewPassword"})
        }
    }),
}
export const forgetPasswordSchame = {
    body:z.strictObject({
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
    }),
}
