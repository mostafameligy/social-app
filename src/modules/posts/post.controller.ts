import { Request, Response, Router } from "express";
import { authMiddleWare, SucessResponse, uploudFiles, validation } from "../../common";
import { createPostSchame, updatePostSchame } from "./post.validation";
import { PostService } from "./post.service";

const router = Router()

async function getAllPostsByUserId(userId:string , populate?:string|string[] ){
    const reslut = populate?await new PostService().getAllPosts(userId, populate) :
    await new PostService().getAllPosts(userId);

    return reslut;
}

router.get("/test" , (req:Request , res:Response)=>{
    return new SucessResponse().message({res , message:"posts sucessfully"})
})
router.get("/getPost/:id",authMiddleWare.auth , async(req:Request , res:Response)=>{
        const reslut = await new PostService().getPost(req.params?.id as string , ["comments", "likesPeople"]);
    return new SucessResponse().message({res , message:"sucess" , data:reslut})
})

router.post("/createPost", authMiddleWare.auth , uploudFiles({}).single("postImage"), validation(createPostSchame) ,async (req:Request , res:Response)=>{
    const reslut = await new PostService().createPost(req.userId , req.body.content , req.file?.filename);
    return new SucessResponse().message({res , message:"posts sucessfully added" , data:reslut})
})

router.get("/getAllPosts" , authMiddleWare.auth , async(req:Request , res:Response)=>{
     const reslut = await getAllPostsByUserId(req.userId , "comments");
    return new SucessResponse().message({res , message:"get user posts sucessfully" , data:reslut})
})

router.get("/getPostsById/:id" , async(req:Request , res:Response)=>{
   const reslut = await getAllPostsByUserId(req.params.id as string , "creator" );
    return new SucessResponse().message({res , message:"get all posts by id sucessfully" , data:reslut});
})

router.patch("/updatePost/:postId" , authMiddleWare.auth , uploudFiles({}).single("postImage") , validation(updatePostSchame) ,async(req:Request , res:Response)=>{
    const reslut = await new PostService().UpdatePost(req.userId , req.params.postId as string , req.body ,req.file?.filename! );
    return new SucessResponse().message({res , message:"updated sucessfully" , data:reslut});
})

router.delete("/HardDeletePost/:postId" , authMiddleWare.auth , async (req:Request , res:Response)=>{
    const reslut = await new PostService().deletePost(req.userId,req.params.postId as string);
        return new SucessResponse().message({res , message:"hard delete sucessfully" });
})
router.delete("/softDeletePost/:postId" , authMiddleWare.auth , async (req:Request , res:Response)=>{
    const reslut = await new PostService().softDelete(req.userId,req.params.postId as string);
        return new SucessResponse().message({res , message:"soft delete sucessfully" });
})
router.patch("/restorPost/:postId", authMiddleWare.auth ,  async(req:Request , res:Response)=>{
    const reslut = await new PostService().restorPost(req.userId , req.params.postId as string);
    return new SucessResponse().message({res , message:"resotr post sucessfully" , data:reslut});
})

router.get("/search/:content" ,authMiddleWare.auth , async(req:Request , res:Response)=>{
    const reslut = await new PostService().searchByContent(req.params.content as string , req.userId)
    return new SucessResponse().message({res , message:"search sucessfully" , data:reslut});
})
router.patch("/like/:postId" , authMiddleWare.auth ,async(req:Request , res:Response)=>{
    const reslut = await new PostService().toggleLike(req.userId , req.params.postId as string)
    return new SucessResponse().message({res , message:"sucessfully" , data:reslut});
})


export default router