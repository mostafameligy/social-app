import mongoose, { HydratedDocument, Model } from "mongoose";
import { IfindOne } from "./repo.interfaces";
import { BadRequestException, IPost, IUser } from "../../common";
import { lte } from "zod";

export class DbRepositery<TRowDocs> {
  constructor(private model: Model<TRowDocs>) {}

  async create(data: Partial<TRowDocs>, populate?:string|string[]): Promise<HydratedDocument<TRowDocs>> {
    try {
      let reslut = await this.model.create(data);
      return reslut;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }
  findOne({ filter, select }: IfindOne<TRowDocs>) {
    try {
      let reslut = this.model.findOne(filter);
      if (select) {
        reslut = reslut.select(select);
      }
      return reslut;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }

 async updateById ({ id, data , populate }: { id: string; data: Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs> , populate?:string|string[] })  {
    try {
      let reslut;
      if(populate){
        reslut = await this.model.findByIdAndUpdate(id, data, {
        returnDocument: "after",
      }).populate(populate);
      }else{
        reslut = await this.model.findByIdAndUpdate(id, data, {
        returnDocument: "after",
      });
      }
      return  reslut
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  };

  async findById(id:string ,populate?:string|string[]){
    try {
      let reslut;
      if(populate){
        reslut = await this.model.findById(id).populate(populate);
      }else{
        reslut = await this.model.findById(id);
      }
      return reslut ;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }


    async findAll(filter:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs>,populate?:string|string[]){
    try {
      let reslut = undefined; 
     
      if(populate){
        reslut =  await this.model.find(filter).populate(populate); 
      }else{
        reslut = await this.model.find(filter)
      }
      return reslut ;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }
  async deleteById(id: string):Promise<boolean>{
    try {
      const reslut = await this.model.findByIdAndDelete(id);
        if(reslut){
          return true;
        }
        return false;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }
    async deleteMany(filter:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs>):Promise<boolean>{
    try {
      const reslut = await this.model.deleteMany(filter);
        if(reslut.deletedCount > 0){
          return true;
        }
        return false;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }
  async updateMany(filter:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs> , updateData:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs>):Promise<boolean>{
    try {
      const reslut = await this.model.updateMany(filter , updateData);
        if(reslut.matchedCount > 0){
          return true;
        }
        return false;
    } catch (error) {
      throw new BadRequestException("error in database");
    }
  }
}
