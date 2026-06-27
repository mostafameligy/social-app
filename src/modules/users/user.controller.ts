import { Request, Response, Router } from "express";
import { userService } from "./user.service";
import { authMiddleWare, uploudFiles } from "../../common";
import { SucessResponse } from "../../common";

const router:Router = Router()

router.get("/getUserProfile" ,authMiddleWare.auth ,  async(req:Request , res:Response )=>{
    const reslut = await userService.getUser(req.userId as string)
    new SucessResponse().message({res,message:"sucess user" , data:reslut});
})
router.patch("/updateProfileImage" , authMiddleWare.auth , uploudFiles({}).single("file") ,  async(req:Request , res:Response )=>{
    const reslut = await userService.updateProfileImage(req.userId as string , req.file!)
    new SucessResponse().message({res,message:"sucess" , data:reslut});
})

router.get("/getUserById/:id",authMiddleWare.auth ,async(req:Request , res:Response)=>{
    const reslut = await userService.getUserById(req.params.id as string);
    new SucessResponse().message({res,message:"sucess" , data:reslut});
})


export default router
