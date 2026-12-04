import { createClient, type RedisClientType } from "redis";

export class RedisService {
  private readonly redis_client: RedisClientType;

  constructor() {
    this.redis_client = createClient({
      url: "rediss://default:gQAAAAAAA7BoAAIgcDJmZTU4ZTAyZGZkYzQ0NTk4YWQ4MDc1Y2RjMzc0MjI1ZA@intimate-cow-241768.upstash.io:6379",
    });
    this.handleEvent()
  }

   handleEvent(){
     this.redis_client.on("error", (error) => {
      console.log("Redis Error:", error);
    });
   }

  async connect() {
    await this.redis_client.connect();
    console.log("Redis connected Successfully");
  }
}

export default new RedisService();
