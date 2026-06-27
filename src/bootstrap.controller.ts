import express from "express";
import type { Express, NextFunction, Request, Response } from "express";
import { authRouter, commentsRouter, postRouter, userRouter } from "./modules";
import { glopalHandelingError, redisServices } from "./common";
import { env } from "./config";
import { dbConnection } from "./DB";
import cors from "cors";
import { GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { createHandler } from "graphql-http/lib/use/express";

export const bootstrap = async () => {
  const app: Express = express();
  app.use(cors(), express.json());

  await dbConnection();
  await redisServices.connect();


  const schema = new GraphQLSchema({
    query:new GraphQLObjectType({
      name:"schameQuary",
      description:"learn quary",
      fields:{
        sayhello :{
          type:GraphQLString,
          description:"say hello",
          resolve:()=>{
            return "hello frist graplql frist session"
          }
        },
        sendEmail:{
          type:GraphQLString,
          resolve:()=>{
            return"mostafa@gmail.com"
          }
        }
          
      }

    })
  })

  app.all("/graphql" , createHandler({schema}));
  app.get("/" , (req:Request , res:Response , next:NextFunction)=>{
    res.status(200).json({message:"loading...."});
  })
  app.use("/auth", authRouter);
  app.use("/user" ,userRouter);
  app.use("/post" , postRouter);
  app.use("/comment" , commentsRouter)
  app.use("/upload", express.static("upload"));
  app.use(glopalHandelingError);

  app.listen(env.port, () => {
    console.log(`server is running in port ${env.port}`);
  });
};
