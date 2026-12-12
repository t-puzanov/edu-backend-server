import nodemailer from "nodemailer";
import config from "../config";

export const smtpTransporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure === "TRUE",
    auth: config.smtp.auth,
});
