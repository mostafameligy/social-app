import mongoose from "mongoose";

export interface IComments{
    creator:mongoose.Types.ObjectId,
    postId:mongoose.Types.ObjectId,
    content:string,
    likesCount?:number,
    likesPeople?:mongoose.Types.ObjectId[],
    commentImage?:string|undefined,
    isDeleted?:boolean,
    createdAt?:Date,
    updatedAt?:Date,
}