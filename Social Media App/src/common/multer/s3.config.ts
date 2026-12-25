import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { StorageEnum } from "./cloud.multer";
import { PutObjectCommand, ObjectCannedACL } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { Upload } from "@aws-sdk/lib-storage";
import { createReadStream } from "node:fs";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { uuid } from "zod";

export const s3Config = () => {
  return new S3Client({
    region: process.env.AWS_REGION as string,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
    },
  });
};

export const uploadFile = async ({
  storageApproch = StorageEnum.MEMORY,
  Bucket = process.env.AWS_BUCKET_NAME as string,
  ACL = "private",
  path = "general",
  file,
}: {
  storageApproch?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path?: string;
  file: Express.Multer.File;
}) => {
  const command = new PutObjectCommand({
    Bucket,
    ACL,
    Key: `${process.env.APPLICATION_NAME}/${path}/${randomUUID()}-${file.originalname}`,
    Body: storageApproch === StorageEnum.MEMORY ? file.buffer : file.path,
    ContentType: file.mimetype,
  });

  await s3Config().send(command);

  console.log(command.input.Key);

  if (!command?.input?.Key) throw new Error("Fail to upload file");

  return command.input.Key;
};

export const uploadLargeFile = async ({
  storageApproch = StorageEnum.MEMORY,
  Bucket = process.env.AWS_BUCKET_NAME as string,
  ACL = "private",
  path = "general",
  file,
}: {
  storageApproch?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path?: string;
  file: Express.Multer.File;
}) => {
  const Key = `${process.env.APPLICATION_NAME}/${path}/${randomUUID()}-${file.originalname}`;

  const upload = new Upload({
    client: s3Config(),

    params: {
      Bucket,
      ACL,
      Key,
      Body:
        storageApproch === StorageEnum.MEMORY
          ? file.buffer
          : createReadStream(file.path),

      ContentType: file.mimetype,
    },
  });

  await upload.done();

  return Key;
};

export const uploadFiles = async ({
  storageApproch = StorageEnum.MEMORY,
  Bucket = process.env.AWS_BUCKET_NAME as string,
  ACL = "private",
  path = "general",
  files,
}: {
  storageApproch?: StorageEnum;
  Bucket?: string;
  ACL?: ObjectCannedACL;
  path?: string;
  files: Express.Multer.File[];
}) => {
  let urls: string[] = [];
  for (const file of files) {
    const key = await uploadFile({
      storageApproch,
      Bucket,
      ACL,
      path,
      file,
    });
    urls.push(key);
  }

  return urls;
};

export const createPresignedURL = async ({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  path = "general",
  ContentType,
  originalname,
  expiresIn = 120,
}: {
  Bucket?: string;
  path: string;
  ContentType: string;
  originalname: string;
  expiresIn?: number;
}) => {
  const command = new PutObjectCommand({
    Bucket,
    Key: `${
      process.env.APPLICATION_NAME
    }/${path}/${uuid()}-presigned-${originalname}`,
    ContentType,
  });

  const url = await getSignedUrl(s3Config(), command, {
    expiresIn,
  });

  if (!url || !command?.input.Key) {
    throw new Error("Fail to generate URL");
  }

  return { url, key: command.input.Key };
};

export const getFile = async ({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  Key,
}: {
  Bucket?: string;
  Key: string;
}) => {
  const command = new GetObjectCommand({
    Bucket,
    Key,
  });

  return await s3Config().send(command);
};

export const createGetPresignedURL = async ({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  Key,
  expiresIn = 120,
  downloadName = "dummy",
}: {
  Bucket?: string;
  Key: string;
  expiresIn?: number;
  downloadName?: string;
}) => {
  const command = new GetObjectCommand({
    Bucket,
    Key,
    ResponseContentDisposition: `attachment; filename="${downloadName}"`,
  });

  const url = await getSignedUrl(s3Config(), command, {
    expiresIn,
  });

  if (!url || !command?.input.Key) {
    throw new Error("Fail to generate URL");
  }

  return url;
};


export const deleteFile = async ({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  Key,
}: {
  Bucket: string;
  Key: string;
}) => {
  const command = new DeleteObjectCommand({
    Bucket,
    Key,
  });
  return await s3Config().send(command);
};

export const deleteFiles = async ({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  urls,
  Quiet = false,
}: {
  Bucket?: string;
  urls: string[];
  Quiet?: boolean;
})=> {
  const Objects = urls.map((url) => {
    return { Key: url };
  });

  const command = new DeleteObjectsCommand({
    Bucket,
    Delete: {
      Objects,
      Quiet,
    },
  });

  return await s3Config().send(command);
};