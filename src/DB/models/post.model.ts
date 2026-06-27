import mongoose from "mongoose";
import { IPost } from "../../common";

const PostSchame = new mongoose.Schema<IPost>({
    creator:{type:mongoose.Schema.Types.ObjectId , required:true , ref:"User"},
    content:{type:String , required:true },
    likesCount:{type:Number, default:0},
    commentsCount:{type:Number, default:0},
    likesPeople:{type:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }] , default:[] },
    postImage:{type:String },
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
})

PostSchame.virtual("comments" , {
    ref:"Comment",
    localField:"_id",
    foreignField:"postId"
})

PostSchame.set("toJSON", {virtuals:true});
PostSchame.set("toObject" , {virtuals:true})

export const postModel =  mongoose.model<IPost>("Posts" , PostSchame) 