import mongoose from "mongoose";
import { env } from "../config";

export const dbConnection = async()=>{
    try {
    await mongoose.connect(env.mongoUrl).then(()=>{
        console.log("mongoose DB connected is sucessfully");
    }).catch((err)=>{
        console.log(err);
        
    })
        
    } catch (error) {
        console.log(error);

        
    }
}