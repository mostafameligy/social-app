import mongoose from "mongoose";
import { IComments } from "../../common";

const commentSchame  =new mongoose.Schema<IComments>({
    creator:{type:mongoose.Schema.Types.ObjectId , required:true , ref:"User"},
    postId:{type:mongoose.Schema.Types.ObjectId , required:true , ref:"Posts"},
    content:{type:String,required:true},
    likesCount:{type:Number , default:0},
    likesPeople:{type:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }] , default:[] },
    commentImage:{type:String },
    isDeleted:{type:Boolean, default:false}
}, {
    timestamps:true
})

export const commentModel = mongoose.model("Comment" , commentSchame) ;

