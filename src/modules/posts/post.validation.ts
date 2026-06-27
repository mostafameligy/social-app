import z from "zod";
/*
    creator:mongoose.Types.ObjectId ,
    content:string,
    likesCount:number,
    likesPeople:mongoose.Types.ObjectId[]
*/
export const createPostSchame = {
    body:z.strictObject({
        content:z.string().min(5).max(500),
        postImage:z.string().optional(),
    })
}
export const updatePostSchame = {
    body:z.strictObject({
        content:z.string().min(5).max(500).optional(),
        postImage:z.string().optional().optional(),
    })
}