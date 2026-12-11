import nodemailer from "nodemailer";
import { env } from "@/lib/env";

const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    ...(env.SMTP_USER && env.SMTP_PASS
        ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } }
        : {}),
});

export interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
    return transporter.sendMail({
        from: env.EMAIL_FROM,
        to,
        subject,
        html,
        text,
    });
}
