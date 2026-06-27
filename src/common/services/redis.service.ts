import { createClient, RedisClientType } from "redis";
import { env } from "../../config";
import { ObjectId } from "mongoose";

export class RedisServices {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({ url: env.redisUrl });
    this.handelConnect();
  }

  handelConnect() {
    this.client.on("error", () => {
      console.log("error in redis");
    });
    this.client.on("ready", () => {
      console.log("redis connected sucessfully");
    });
  }

  async connect() {
    await this.client.connect();
  }

  creatRevokeKey = ({ token, userId }: { userId: ObjectId|string; token: string }) => {
    return `rovokeToken::${userId}::${token}`;
  };

  set = async ({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: any;
    ttl?: number;
  }): Promise<string | null> => {
    if (typeof value == "object") {
      value = JSON.stringify(value);
    }
    if (ttl) {
      return await this.client.set(key, value, {
        EX: ttl,
      });
    }
    return await this.client.set(key, value);
  };

  async get(key: string): Promise<string | null> {
    let data = await this.client.get(key);
    try {
      data = JSON.parse(data!);
    } catch (error) {}
    return data;
  }

  ttl = async (key: string): Promise<number> => {
    return await this.client.ttl(key);
  };

  exists = async (key: string): Promise<number> => {
    return await this.client.exists(key);
  };

  redisDelete = async (key: string): Promise<number> => {
    return await this.client.del(key);
  };

  mget = async (...keys: string[]):Promise<(string|null)[]> => {
    return await this.client.mGet(keys);
  };
  keys = async (prefix: string):Promise<string[]> => {
    return await this.client.keys(`${prefix}*`);
  };
}

export const redisServices = new RedisServices();
