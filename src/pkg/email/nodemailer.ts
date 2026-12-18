
import nodemailer from "nodemailer";
import { IMailProvider } from "./mail.interface";
import { env } from "../../lib/config/env";

export class NodemailerProvider implements IMailProvider {
  private transporter = nodemailer.createTransport({ service: "gmail", auth: env.mail });

  async send(to: string, subject: string, text: string): Promise<void> {
    try {
      await this.transporter.sendMail({ from: env.mail.user, to, subject, text });
    } catch (err) {
      console.error("MAIL ERROR >>>", err);
      throw err;
    }
  }
}
