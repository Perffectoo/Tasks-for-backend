
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

import {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/globalErrorHandling";


// ================= File Validation =================

export const fileValidation = {
  images: [
    "image/png",
    "image/jpg",
    "image/jpeg",
  ],

  videos: [
    "video/mp4",
    "video/mpeg",
  ],

  audios: [
    "audio/webm",
    "audio/mpeg",
    "audio/mp4",
  ],

  documents: [
    "application/pdf",
    "application/msword",
    "application/vnd.ms-excel",
  ],
};


// ================= Magic Numbers =================

export const validationMagicNumbers = (
  allowedTypes: string[] = []
) => {

  const allowed = allowedTypes.map((type) =>
    type === "image/jpg" ? "image/jpeg" : type
  );

  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    const files: Express.Multer.File[] = req.file
      ? [req.file]
      : Array.isArray(req.files)
        ? req.files
        : Object.values(req.files ?? {}).flat();

    try {

      const { fileTypeFromBuffer } =
        await import("file-type");

      for (const file of files) {

        const buffer = await fs.promises.readFile(
          file.path
        );

        const type = await fileTypeFromBuffer(buffer);

        if (!type || !allowed.includes(type.mime)) {
          throw new AppError(
            `Invalid file type: ${file.originalname}`,
            400
          );
        }
      }

      next();

    } catch (error) {

      await Promise.all(
        files.map((file) =>
          fs.promises.unlink(file.path).catch(() => {})
        )
      );

      next(error);
    }
  };
};


// ================= Upload Interface =================

interface ILocalFileUpload {
  customPath?: string;
  validation?: string[];
  maxSize?: number;
}


// ================= Local File Upload =================

export const localFileUpload = ({
  customPath = "general",
  validation = [],
  maxSize = 5 * 1024 * 1024,
}: ILocalFileUpload = {}) => {

  const basePath = `uploads/${customPath}`;

  const allowed = validation.map((type) =>
    type === "image/jpg" ? "image/jpeg" : type
  );

  const storage = multer.diskStorage({

    destination: (req, file, cb) => {

      try {

        const userId = req.user?.id;

        if (!userId) {
          return cb(
            new AppError("Unauthorized", 401),
            ""
          );
        }

        const fullPath = path.resolve(
          "src",
          basePath,
          userId
        );

        fs.mkdirSync(fullPath, {
          recursive: true,
        });

        cb(null, fullPath);

      } catch (error) {
        cb(error as Error, "");
      }
    },

    filename: (req, file, cb) => {

      const extension = path.extname(
        file.originalname
      );

      const uniqueFileName =
        `${randomUUID()}${extension}`;

      file.finalPath =
        `${basePath}/${req.user?.id}/${uniqueFileName}`;

      cb(null, uniqueFileName);
    },
  });


  const fileFilter: multer.Options["fileFilter"] = (
    req,
    file,
    cb
  ) => {

    const mimeType = file.mimetype === "image/jpg"
      ? "image/jpeg"
      : file.mimetype;

    if (!allowed.includes(mimeType)) {
      return cb(
        new AppError("Invalid file type", 400)
      );
    }

    cb(null, true);
  };


  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxSize,
      files: 10,
    },
  });
};
