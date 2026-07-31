import nodemailer from "nodemailer";

const mailTransport = nodemailer.createTransport({
  host: process.env.NODEMAILER_HOST,
  port: Number(process.env.NODEMAILER_PORT), //! env values are strings, nodemailer wants a number
  secure: process.env.NODEMAILER_SECURE === "true",
  service: process.env.NODEMAILER_SERVICE,
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_PASSWORD,
  },
});

export default mailTransport;
