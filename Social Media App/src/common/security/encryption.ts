import crypto from "node:crypto";
import { ENC_KEY } from "../../config/config.service";

const IV_LENGTH = 16;
const ENCRYPTION_SECRET_KEY = Buffer.from(ENC_KEY); // must be 32 Byte

export const encrypt = (text: string): string => {
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    iv,
  );

  let encryptedData: string = cipher.update(text, "utf-8", "hex");
  encryptedData += cipher.final("hex");

  return `${iv.toString("hex")}:${encryptedData}`; // asd65zsd65zsd56sz6d5zs46d
};

export const decrypt =async (encryptedData: string): Promise<string> => {
  const [ivHex, encryptedText] = encryptedData.split(":");
  if (!ivHex || !encryptedText) {
    throw new Error("Invalid encrypted data format");
  }

  const binaryLikeIv: Buffer = Buffer.from(ivHex, "hex");

  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    binaryLikeIv,
  );

  let decryptedData = decipher.update(encryptedText, "hex", "utf-8");
  decryptedData += decipher.final("utf-8");

  return decryptedData;
};
