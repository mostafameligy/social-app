import express from "express";
import type { Express, NextFunction, Request, Response } from "express";
import { authRouter, commentsRouter, postRouter, userRouter } from "./modules";
import { glopalHandelingError, redisServices } from "./common";
import { env } from "./config";
import { dbConnection } from "./DB";
import cors from "cors";
import {Server} from "socket.io"
export const bootstrap = async () => {
  const app: Express = express();
  app.use(cors(), express.json());



  await dbConnection();
  await redisServices.connect();
  app.get("/" , (req:Request , res:Response , next:NextFunction)=>{
    res.status(200).json({message:"loading...."});
  })
  app.use("/auth", authRouter);
  app.use("/user" ,userRouter);
  app.use("/post" , postRouter);
  app.use("/comment" , commentsRouter)
  app.use("/upload", express.static("upload"));
  app.use(glopalHandelingError);

  const httpServer = app.listen(env.port, () => {
    console.log(`server is running in port ${env.port}`);
  });
  const io = new Server(httpServer);
  io.on("connection" , (socket)=>{
    console.log(socket.id," : socket io is connection sucessfully");

    socket.on("message" , (data , callback)=>{
      console.log(data);
      socket.emit("messageResponse" ,"test backend")
      callback("test from backend callback")
    }) 
  })
};
















  // const schema = new GraphQLSchema({
  //   query: new GraphQLObjectType({
  //     name:'rootQuary',
  //     description:"this is made to understand schame",
  //     fields:{
  //       sayHi:{
  //         type:GraphQLString,
  //         description:"hello this is say hello Quary",
  //         resolve:():string=>{
  //           return "say hi Quary"
  //         }
  //       },
  //       test2:{
  //         type: new GraphQLObjectType({
  //           name:"testReturnObject",
  //           description:"test2",
  //           fields:{
  //             message:{type:GraphQLString}
  //           }
  //         }),
  //         description:"test2 desc",
  //         resolve:()=>{
  //           return {message:"Hello New User"}
  //         }
      
  //       }
  //     }
  //   })
  // })

  // app.all("/graphQl" , createHandler({schema}))

