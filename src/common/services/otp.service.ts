import { ObjectId } from "mongoose";

export const createOtp = (): number => {
  let otp: number = Math.floor(Math.random() * 100000);
  if (otp < 10000) {
    otp *= 10;
  }
  return otp;
};


export const createOtpKey = (userId:string):string=>{
    return `otp::${userId}`;
}

export const createRestPasswordOtpKey = (userId:string):string=>{
    return `ResetPasswordOtp::${userId}`;
}


export const createOtpandKey=(userId:string): {
    otp: number
    key: string
}=>{
    return {
        otp :createOtp(),
        key:createOtpKey(userId)
    }
}
