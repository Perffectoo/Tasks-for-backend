import multer, { type FileFilterCallback } from "multer";
import os from "node:os";
import { randomUUID } from "node:crypto";
import type { Request } from "express";
import { AppError } from "../../common/utils/globalErrorHandling";

export enum StorageEnum {
  MEMORY = "MEMORY",
  DISK = "DISK",
}

export const fileValidation = {
  images: ["image/png", "image/jpeg", "image/jpg"],

  pdf: ["application/pdf"],

  doc: [
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

export const cloudFileUpload = ({
  validation = [],
  storageApproch = StorageEnum.MEMORY,
  maxFileSize = 5 * 1024 * 1024, 
}: {
  validation?: string[];
  storageApproch?: StorageEnum;
  maxFileSize?: number;
}) => {

  const storage =
    storageApproch === StorageEnum.MEMORY
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: os.tmpdir(),

          filename: (req, file, cb) => {
            cb(null, `${randomUUID()}-${file.originalname}`);
          },
        });

  function fileFilter(
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) {
    if (!validation.includes(file.mimetype)) {
      return cb(new AppError("Invalid File Type", 400));
    }

    return cb(null, true);
  }

  console.log(os.tmpdir());

  return multer({
    fileFilter,
    limits: { fileSize: maxFileSize },
    storage,
  });
};