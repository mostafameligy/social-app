import { Request, Response, Router } from "express";
import { authMiddleWare, SucessResponse, uploudFiles, validation } from "../../common";
import { CommentService } from "./comments.service";
import { createCommentSchame, updateCommentSchame } from "./comments.validation";

const router = Router();

router.get("/test" , (req:Request , res:Response)=>{
    return new SucessResponse().message({res , message:"comments sucessfully"});
})
router.post("/createComment/:postId" ,authMiddleWare.auth , uploudFiles({}).single("commentImage") , validation(createCommentSchame) ,async (req:Request , res:Response)=>{
    const reslut = await new CommentService().createCommect(req.userId , req.params.postId as string , req.body.content , req.file?.filename);
    return new SucessResponse().message({res , message:"add comment sucessfully" , data:reslut});
})

router.get("/getAllComments/:postId" , authMiddleWare.auth ,  async(req:Request , res:Response)=>{
    const reslut =  await new CommentService().getAllComments(req.params.postId as string);
    return new SucessResponse().message({res , message:"sucessfully" , data:reslut});
})

router.delete("/deleteComment/:commentId" , authMiddleWare.auth , async(req:Request , res:Response)=>{
    const reslut = await new CommentService().deleteComment(req.userId , req.params.commentId as string);
    return new SucessResponse().message({res , message:"comment deleted sucessfully" , data:reslut});
})

router.delete("/softDeleteComment/:commentId" ,authMiddleWare.auth ,async(req:Request , res:Response)=>{
    const reslut = await new CommentService().softDelete(req.userId , req.params.commentId as string);
    return new SucessResponse().message({res , message:"comment hide sucessfully" , data:reslut});
})

router.patch("/updateComment/:commentId",authMiddleWare.auth,uploudFiles({}).single("commentImage") ,validation(updateCommentSchame) , async(req:Request , res:Response)=>{
    const reslut = await new CommentService().UpdateComment(req.userId , req.params.commentId as string , req.body.content, req.file?.filename);
    return new SucessResponse().message({res , message:"comment udated sucessfully" , data:reslut});
})

router.patch("/restorComment/:commentId" , authMiddleWare.auth , async(req:Request , res:Response)=>{
    const reslut = await new CommentService().restorComment(req.userId , req.params.commentId as string);
    return new SucessResponse().message({res , message:"comment restor sucessfully" , data:reslut});
})

router.patch("/like/:commentId" , authMiddleWare.auth , async(req:Request , res:Response)=>{
    const reslut = await new CommentService().toogleLike(req.userId , req.params.commentId as string);
    return new SucessResponse().message({res , message:"like sucessfully" , data:reslut});
})
export default router