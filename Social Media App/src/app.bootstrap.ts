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
import RedisService from "./DB/redis.connection";
import { authRouter, PostRouter, CommentsRouter, UserRouter } from "./modules";
import { corsOptions } from "./common/cors/cors";
import { pipeline } from "stream/promises";
import { deleteFile, deleteFiles, getFile } from "./common/multer/s3.config";
import { initializeFirebase } from "./common/firebase/firebase.config";

const createS3WriteStreamPipe = pipeline;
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
  initializeFirebase();
  await ConnectionDB();
  await RedisService.connect();

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "Hello World" });
  });

  app.get("/uploads/*path", async (req, res) => {
    // serve static files
    const { path } = req.params as unknown as { path: string[] };
    const Key = path.join("/");
    const s3Response = await getFile({ Key });

    if (!s3Response.Body) {
      throw new Error("Fail to Fetch Asset");
    }
    const { downloadName } = req.query as { downloadName: string };
    if (downloadName) {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${downloadName}"`,
      );

      res.set("Content-Type", s3Response.ContentType);

      return await createS3WriteStreamPipe(
        s3Response.Body as NodeJS.ReadableStream,
        res,
      );
    }
  });
  app.delete("/test-s3", async (req: Request, res: Response) => {
    const { Key } = req.query as { Key: string };

    if (!Key) {
      throw new AppError("Key is required", 400);
    }

    const results = await deleteFile({
      Bucket: process.env.AWS_BUCKET_NAME as string,
      Key,
    });

    return res.status(200).json({
      message: "Done",
      results,
    });
  });

  // Delete Multiple Files
  app.get("/test", async (req: Request, res: Response) => {
    const results = await deleteFiles({
      urls: [
        "SOCIAL_MEDIA_APP/users/693f1f52041a3f3211372610/728d8d4f-b07d-453a-a13b-7492c4c19715-presigned-file3.jpeg",
        "SOCIAL_MEDIA_APP/users/693f1f52041a3f3211372610/c3f80542-042d-4adb-8337-db1669a13d58-presigned-images.jpeg",
      ],
    });

    return res.status(200).json({ message: "Done", results });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/post", PostRouter);
  app.use("/api/comments", CommentsRouter);
  app.use("/api/user", UserRouter);

  app.use(
    "{/*demo}",
    (req: Request, res: Response, next: NextFunction): Response => {
      throw new AppError(
        `Url:${req.originalUrl} with method:${req.method} not found`,
        404,
      );
    },
  );

  app.use(GlobalErrorHandler);

  app.listen(port, () => console.log(`Example app listening on port ${port}!`));
};

export default bootstrap;
