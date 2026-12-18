import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { PORT } from "./config/config.service";
import {
  AppError,
  GlobalErrorHandler,
} from "./common/utils/globalErrorHandling";
import ConnectionDB from "./DB/connectionDB";
import  RedisService  from "./DB/redis.connection";
import{authRouter,PostRouter,CommentsRouter,UserRouter}from "./modules";
import { corsOptions } from "./common/cors/cors";



const app = express();
const port = PORT;
const limiter = rateLimit({
  windowMs: 60 * 5 * 1000,
  limit: 20,
  message: {
    success: false,
    message: "Too Many Request,Game Over....",
  },
});

const bootstrap = async () => {
  app.use(express.json(), cors(corsOptions), helmet(), limiter);
  
  await ConnectionDB();
  await RedisService.connect();

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "Hello World" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/post", PostRouter);
  app.use("/api/comments", CommentsRouter);
  app.use("/api/user", UserRouter); 

  app.use("{/*demo}", (req: Request, res: Response, next: NextFunction):Response => {
    throw new AppError(
      `Url:${req.originalUrl} with method:${req.method} not found`,
      404,
    );
  });

  app.use(GlobalErrorHandler);

  app.listen(port, () => console.log(`Example app listening on port ${port}!`));
};

export default bootstrap;
