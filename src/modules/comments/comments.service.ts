import mongoose from "mongoose";
import {  BadRequestException, FileService, IComments, IPost, NotFoundException } from "../../common"
import {  commentModel, DbRepositery, postModel } from "../../DB"

export class CommentService{
    private postService:DbRepositery<IPost>
    private commentService:DbRepositery<IComments>
    private imageService:FileService
    constructor(){
        this.postService = new DbRepositery(postModel);
        this.commentService = new DbRepositery(commentModel)
        this.imageService = new FileService
    }

    async createCommect(userId:string , postId:string , content:string , imagePath?:string):Promise<IComments>{
        const checkPost = await this.postService.findById(postId);
        
        if(!checkPost||checkPost.isDeleted){
            throw new BadRequestException("post not found");
        }
        const data:Partial<IComments> = {
            content, 
            creator:new mongoose.Types.ObjectId(userId),
            postId:new mongoose.Types.ObjectId(postId),
        }
        if(imagePath){
            data.commentImage = this.imageService.createImaegLink(imagePath);
        }
        const reslut = await this.commentService.create(data)
        if(!reslut){
            throw new NotFoundException("error in add comment try agai later")
        }
        //update comment count when i add count incerpt
        await this.postService.updateById({id:postId , data:{commentsCount:checkPost.commentsCount!+1}})
        return reslut;
    }
    async getAllComments(postId:string):Promise<IComments[]>{
        const checkPost = await this.postService.findById(postId);
        
        if(!checkPost||checkPost.isDeleted){
            throw new BadRequestException("post not found");
        } 
        const reslut = await this.commentService.findAll({isDeleted:false , postId },["creator"]);
        return reslut;
    }
    async deleteComment(userId:string , commentId:string):Promise<boolean>{
        const comment = await this.commentService.findById(commentId);
        if(comment){
            const checkPost = await this.postService.findById(comment?.postId.toString());
            if(!checkPost){
                throw new BadRequestException("can not found the post")
            }
            else if(comment.creator.toString() == userId||userId == checkPost.creator.toString()){
                const deletedComment = await this.commentService.deleteById(commentId);
                //decrept comment when remove comment 
                await this.postService.updateById({id:checkPost._id.toString()  ,data:{commentsCount :checkPost.commentsCount!-1} })

                return deletedComment
            }
        }
        throw new BadRequestException("comment not found") 
    }
    async softDelete(userId:string , commentId:string){
        const comment = await this.commentService.findById(commentId);
        if(comment){
            if(comment.isDeleted){
                throw new BadRequestException("comment already deleted")
            }
            const checkPost = await this.postService.findById(comment?.postId.toString());
            if(!checkPost){
                throw new BadRequestException("can not found the post")
            }
            if(comment?.creator.toString() == userId||userId == checkPost?.creator.toString()){
                const deletedComment = await this.commentService.updateById({id:commentId , data:{isDeleted:true} , populate:["postId", "creator"] });
                //decrept comment when hide comment 
                
                await this.postService.updateById({id:checkPost._id.toString()  ,data:{commentsCount :checkPost.commentsCount!-1} })
                return deletedComment
            }
        }
        throw new BadRequestException("comment not found") 
    } 
    async UpdateComment(userId:string , commentId:string , content :string , imagePath?:string){
        if(!content && !imagePath){
            throw new BadRequestException("nothing to update")
        }
        const comment = await this.commentService.findById(commentId);
        if(comment && comment?.creator.toString() == userId){
            if(comment.isDeleted){
                throw new BadRequestException("comment is deleted")
            }
                let data:Partial<IComments> = {
                    content
                }
                if(imagePath){
                    data.commentImage = this.imageService.createImaegLink(imagePath)
                }
                const updatedComment = await this.commentService.updateById({id:commentId , data , populate:["postId", "creator"] });
                return updatedComment
        }
        throw new BadRequestException("comment not found")
    }
    async restorComment(userId:string,commentId:string){
        const comment = await this.commentService.findById(commentId);
        
        if(comment){
            if(comment?.isDeleted == false){
                throw new BadRequestException("comment already active") 
            }
            const checkPost = await this.postService.findById(comment?.postId.toString());
            if(!checkPost){
                throw new BadRequestException("can not found the post")
            }
            if(comment?.creator.toString() == userId||userId == checkPost?.creator.toString()){
                const reslut = await this.commentService.updateById({id:commentId , data:{isDeleted:false} , populate:["creator" , "postId"] });
                //incrept comment when active comment 
                
                await this.postService.updateById({id:checkPost._id.toString()  ,data:{commentsCount :checkPost.commentsCount!+1} })
                return reslut
            }
        }
        throw new BadRequestException("comment not found") 
    }
    async toogleLike(userId:string, commentId:string){
        let comment = await this.commentService.findById(commentId);
        if(!comment || comment?.isDeleted){
            throw new NotFoundException("comment not found");
        }
        let isLiked  = comment.likesPeople?.map(id=>id.toString()).includes(userId);
        if(isLiked){
            await this.commentService.updateById({
                id:commentId,
                data :{
                    $pull:{
                        likesPeople:userId
                    },
                    likesCount : comment.likesCount!-1
                }
            })
        }else{
            await this.commentService.updateById({
                id:commentId,
                data:{
                    $addToSet:{
                        likesPeople:userId
                    },
                    likesCount : comment.likesCount!+1
                }
            })
        }
        let reslut = await this.commentService.findById(commentId , ["likesPeople", "postId" , "creator"]);;
        return reslut;
    }
}