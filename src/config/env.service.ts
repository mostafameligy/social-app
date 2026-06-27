import { config } from "dotenv";
import Path from "path"
config({path:Path.resolve(`./.env.${process.env.NODE_ENV}`)});

export const env = {
  port: process.env.PORT as string,
  mongoUrl: process.env.MONGO_URL as string,
  mood: process.env.MOOD as string,
  salt: process.env.SALT as string,
  tokenKey: process.env.JWT_KEY as string,
  userSignture: process.env.USER_SIGNETURE as string,
  adminSignture: process.env.ADMIN_SIGNETURE as string,
  userRefreshSignture: process.env.USER_REFRESH_SIGNETURE as string,
  adminRefreshSignture: process.env.ADMIN_REFRESH_SIGNETURE as string,
  baseUrl: process.env.BASE_URL as string,
  redisUrl: process.env.REDIS_URl as string,
  appPassword: process.env.APP_PASSWORD as string,
  appEmail: process.env.APP_EMAIL as string,
};
