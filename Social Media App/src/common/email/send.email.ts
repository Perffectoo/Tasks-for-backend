import Mail from "nodemailer/lib/mailer";
import { createTransport } from "nodemailer";
import {
  USER_EMAIL,
  USER_PASSWORD
} from "../../config/config.service";

export const sendEmail = async (
  data: Mail.Options
): Promise<void> => {

  if (!data.html && !data.attachments?.length && !data.text) {
    throw new Error("Missing Email Content");
  }

  const transporter = createTransport({
    service: "gmail",
    auth: {
      user: USER_EMAIL,
      pass: USER_PASSWORD,
    },
  });

  await transporter.sendMail({
    ...data,
    from: `"Route Academy" <${USER_EMAIL}>`,
  });
};