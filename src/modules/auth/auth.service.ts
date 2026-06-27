import { HydratedDocument, Model } from "mongoose";
import { BadRequestException, createOtp, createOtpandKey, createOtpKey, createRestPasswordOtpKey, FileService, Hash, IUser, NotFoundException, ProviderEnums, redisServices, RedisServices, sendEmail, tokenService, TokenService } from "../../common";
import { DbRepositery, userModel } from "../../DB";
import { LoginDto, ResetPasswordDto, SignupDto, VerifyDto } from "./auth.dto";
import mongoose from "mongoose";

 
class AuthService {
  private userModel : Model<IUser>
  private userReposatery :DbRepositery<IUser>
  private hashData : Hash
  private redisService : RedisServices
  private tokenService :TokenService
  private fileService :FileService
  constructor() {
    this.userModel = userModel;
    this.userReposatery = new DbRepositery(this.userModel)
    this.hashData = new Hash()
    this.redisService = redisServices
    this.tokenService = tokenService
    this.fileService = new FileService
  }

 async login(data: LoginDto) {
    const findUser = await this.userReposatery.findOne({filter:{email:data.email , provider:ProviderEnums.System } });
    if(findUser){
      const matchPassword = await this.hashData.compareHash(data.password , findUser.password);
      if(matchPassword){
        let {refreshToken , token} = this.tokenService.createToken(findUser);
        return {findUser,token,refreshToken};
      }
    }
      throw new BadRequestException("incorrect email or password")
  }
async signUp(data:SignupDto , profileImage? :string):Promise<IUser> {
  const userCheck = await this.userReposatery.findOne({filter:{email:data.email}});
  if(userCheck){
    throw new BadRequestException("email already exist try another one");
  }
  let  reslut : HydratedDocument<IUser>  ;
    if(profileImage){
      data.profileImage = this.fileService.createImaegLink(profileImage)
    }else{
       data.profileImage = " "
    }
    data.password = await this.hashData.generateHash({text:data.password})

    reslut = await this.userReposatery.create(data)
    if(!reslut){
      throw new BadRequestException("user created falied try again");
    }

    const otpInfo = createOtpandKey(String(reslut._id));
    const hashOtp = await this.hashData.generateHash({text:String(otpInfo.otp)});
    await this.redisService.set({key:otpInfo.key , value:hashOtp});
    
    await sendEmail({
      to:data.email,
      subject:"signUp"
    },otpInfo.otp)
    return reslut;
  }
  
  async verifyEmail(data:VerifyDto):Promise<IUser|null>{
    const findEmail = await this.userReposatery.findOne({filter:{email:data.email}});
    if(!findEmail){
      throw new NotFoundException("email Not found try another one")
    }
    if(findEmail.confrimEmail){
      throw new BadRequestException("user already is verifyed")
    }
    const otpKey = createOtpKey(String(findEmail._id));
    const checkRedisOtp = await this.redisService.get(otpKey);
    if(!checkRedisOtp){
      throw new NotFoundException("otp not found or expired")
    }
    if(await this.hashData.compareHash(data.otp , checkRedisOtp)){
      await this.redisService.redisDelete(otpKey)
      const reslut = await this.userReposatery.updateById({id:String(findEmail._id) , data :{confrimEmail:true} })
      return reslut
    }else{
      throw new BadRequestException("otp not match")
    }
  }
  async logout(token:string , userId:string):Promise<string>{
    const revokeToken = this.redisService.creatRevokeKey({token , userId});
    const reslut = await this.redisService.set({key:revokeToken , value:token , ttl:3600});
    if(reslut){
      return `loged out sucessfully`;
    }
    throw new BadRequestException("error in logout try again later");
  }

  async resendOtp( email:string){
    const user = await this.userReposatery.findOne({filter:{email}})
    if(!user){
      throw new NotFoundException("user not found")
    }
    if(user.confrimEmail){
      throw new BadRequestException("user already verified")
    }
      const newOtp = String(createOtp());
      const otpKey = createOtpKey(user.id)
      const hashedOtp =await this.hashData.generateHash({text:newOtp});
      await this.redisService.set({key:otpKey , value:hashedOtp , ttl:300})
      try {
          await sendEmail({
          subject:"resend otp",
          to:user.email
        }, +newOtp);
      } catch (error) {
          await this.redisService.redisDelete(otpKey);
          throw error;
      }

      return `otp resend sucessfully`
  }

  async changePassword(userId:string,oldPassword:string, newPassword:string , token:string){
    const checkUser = await this.userReposatery.findById(userId);
    if(!checkUser){
      throw new BadRequestException("user not found");
    }
    const compareOldPassword = await this.hashData.compareHash(oldPassword , checkUser.password);
    if(!compareOldPassword){
      throw new BadRequestException("old password is not match");
    }
    const hashNewPassword = await this.hashData.generateHash({text :newPassword});
    const updatedData = await this.userReposatery.updateById({id:userId , data:{password:hashNewPassword}});
    if(!updatedData){
      throw new BadRequestException("error in change password try again");
    }
    const revokeTokenKey = this.redisService.creatRevokeKey({userId , token});
    await this.redisService.set({
      key:revokeTokenKey,
      value:token,
      ttl:3600
    })
    return updatedData
  }

    async forgetPassword(email:string ){
      const checkUser = await this.userReposatery.findOne({filter:{email}});
      if(!checkUser){
        throw new NotFoundException("user not found");
      }
      if(!checkUser.confrimEmail){
        throw new BadRequestException("user must be verified frist" );

      }
      const resetPasswordKey = createRestPasswordOtpKey(checkUser.id);
      const newOtp = createOtp();
      const hashedOtp = await this.hashData.generateHash({text:String(newOtp)});
     try {
        await this.redisService.set({
        key:resetPasswordKey,
        value:hashedOtp,
        ttl:300
      })
      await sendEmail({
        subject:"to change password",
        to:email
      }, newOtp)
      return true
      
  } catch (error) {
    throw error
  }
    }

    async resetPassword(data:ResetPasswordDto) {
      const checkUser = await this.userReposatery.findOne({filter:{email:data.email}});
      if(!checkUser){
        throw new NotFoundException("user not found");
      }
      if(!checkUser.confrimEmail){
        throw new BadRequestException("user must be verified");
      }
      const createOtpKey = createRestPasswordOtpKey(checkUser.id);
      const getRedisKey = await this.redisService.get(createOtpKey);
      if(!getRedisKey){
        throw new BadRequestException("otp must be invalid or expired")
      }
      const compareOtps = await this.hashData.compareHash(data.otp ,getRedisKey );
      if(!compareOtps){
        throw new BadRequestException("invalid otp");
      }

      const isTheSamePassword = await this.hashData.compareHash(data.newPassword , checkUser.password);
      if(isTheSamePassword){
        throw new BadRequestException("new password must be different from old password")
      }
 
      const hashedNewPassword = await this.hashData.generateHash({text:data.newPassword});
      const newData = await this.userReposatery.updateById({id:checkUser.id , data :{password:hashedNewPassword}});
      await this.redisService.redisDelete(createOtpKey)
      return newData;
    }
}



export default new AuthService();
