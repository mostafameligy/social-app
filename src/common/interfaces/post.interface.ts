import mongoose from "mongoose";

export interface IPost {
    creator:mongoose.Types.ObjectId ,
    content:string,
    likesCount:number,
    likesPeople:mongoose.Types.ObjectId[],
    postImage?:string|undefined,
    isDeleted?:boolean,
    commentsCount?:number,
    createdAt?:Date,
    updatedAt?:Date,
}