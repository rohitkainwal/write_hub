import mailTransport from "../config/nodemailer.config.js";
import CustomError from "./CustomError.util.js";

export const sendEmail = async (to, subject, text, html) => {
  try {
    const sentMail = await mailTransport.sendMail({
      from: `"WriteHub" <${process.env.NODEMAILER_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });

    //~ only the id, dumping the whole response was too noisy
    console.log("mail sent to", to, "-->", sentMail.messageId);
    return sentMail;
  } catch (error) {
    console.error("mail sending failed:", error.message);
    throw new CustomError(500, "Could not send the email, please try again");
  }
};
