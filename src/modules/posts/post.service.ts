import mongoose from "mongoose";
import { BadRequestException, FileService, IComments, IPost, IUser, NotFoundException, TokenService } from "../../common";
import { commentModel, DbRepositery, postModel, userModel } from "../../DB";


export class PostService{
  private userReposatery :DbRepositery<IUser>
  private postReposatery :DbRepositery<IPost>
  private fileService :FileService  
  private CommentRepo :DbRepositery<IComments>
    constructor(){
        this.userReposatery = new DbRepositery(userModel);
        this.postReposatery = new DbRepositery(postModel);
        this.fileService = new FileService
        this.CommentRepo = new DbRepositery(commentModel)
    }
   async createPost(userId:string,content:string , postImage? :string ):Promise<IPost>{
        const checkUser = await this.userReposatery.findById(userId); 
        if(!checkUser){
           throw new NotFoundException("user not found");
        }
        const data:Partial<IPost> = {
            creator:new mongoose.Types.ObjectId(userId) ,
            content
        }
        if(postImage){
            data.postImage = this.fileService.createImaegLink(postImage);
        }
        const post = await this.postReposatery.create(data);
        return post;
    }
        async getPost(postId:string , populate?:string|string[]){

        let post = await this.postReposatery.findById(postId, populate) 
        if(post && !post?.isDeleted){
            return post
        }else{
           throw new NotFoundException("user not found");
        }
    } 
    async getAllPosts(userId:string , populate?:string|string[]):Promise<IPost[]>{
        const checkUser = await this.userReposatery.findById(userId); 
        if(!checkUser){
           throw new NotFoundException("user not found");
        }
        let posts = populate ? await this.postReposatery.findAll({creator:new mongoose.Types.ObjectId(userId),isDeleted:false}, populate) : 
        await this.postReposatery.findAll({creator:new mongoose.Types.ObjectId(userId),isDeleted:false});
        
        return posts
    }
    async UpdatePost(userId:string , postId:string ,data:Partial<IPost> , newImage:string):Promise<IPost>{
        const checkPost = await this.postReposatery.findById(postId);
        
        if(!checkPost || checkPost?.creator.toString()!= userId||checkPost.isDeleted){
            throw new NotFoundException("post not found")
        }
        if(newImage){
           data.postImage = this.fileService.createImaegLink(newImage)
        }
        const newData = await this.postReposatery.updateById({id:postId , data})
        if(!newData){
            throw new BadRequestException("error in update try again")
        }
        return newData;
    }
    async deletePost(userId:string,postId:string):Promise<boolean>{
        const checkPost = await this.postReposatery.findById(postId);
        if(!checkPost || checkPost?.creator.toString()  != userId){
            throw new NotFoundException("post not found")
        }
        const reslut = await this.postReposatery.deleteById(postId);
        if(reslut){
            await this.CommentRepo.deleteMany({postId});
            return reslut
        }else{
            throw new BadRequestException("error in delete try again")
        }
    }
        async softDelete(userId:string , postId:string):Promise<boolean>{
        const checkPost = await this.postReposatery.findById(postId);
        
        if(!checkPost || checkPost?.creator.toString()  != userId){
            throw new NotFoundException("post not found")
        }
        const isdeleted = await this.postReposatery.updateById({id:postId , data:{isDeleted:true}});

        if(!isdeleted){
            throw new BadRequestException("error in deleted try again")
        }
        return true;
    }
        async restorPost(userId:string , postId:string  ):Promise<IPost>{
        const checkPost = await this.postReposatery.findById(postId);
        
        if(!checkPost || checkPost?.creator.toString()!= userId){
            throw new NotFoundException("post not found")
        }
        if(!checkPost.isDeleted){
            throw new NotFoundException("post alresdy active")
        }
        const newData = await this.postReposatery.updateById({id:postId , data:{isDeleted:false}});
        //restor comment when restor post
        // await this.CommentRepo.updateMany({postId} , {isDeleted:false});

        if(!newData){
            throw new BadRequestException("error in update try again")
        }
        return newData;
    }

    async searchByContent(content:string , userId:string):Promise<IPost[]>{
        const checkUser = await this.userReposatery.findById(userId);
        if(!checkUser){
            throw new NotFoundException("user not found")
        }
        const reslut = await this.postReposatery.findAll({content:new RegExp(content, "i"), isDeleted:false});
        return reslut;
    }

    async toggleLike(userId :string , postId:string){
        const checkPost = await this.postReposatery.findById(postId);

        if(!checkPost ||checkPost.isDeleted){
            throw new NotFoundException("post not found")
        }
        const isLiked = checkPost.likesPeople.map(id=>id.toString()).includes(userId);
        if(isLiked){
            await  this.postReposatery.updateById({id:postId ,data:{
                $pull:{
                    likesPeople:userId
                },
                $inc: {
                    likesCount: -1
                }
            } })
        }else{
             await this.postReposatery.updateById({id:postId, data:{
                $addToSet:{
                    likesPeople:userId
                },
                $inc: {
                    likesCount: 1
                }
            }})
        }
        const finalReslut = await  this.postReposatery.findById(postId , "likesPeople")
        return finalReslut;
    }
    
    
}