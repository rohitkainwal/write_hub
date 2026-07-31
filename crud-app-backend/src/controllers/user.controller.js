import crypto from "crypto";
import userModel from "../models/user.model.js";
import asyncHandler from "express-async-handler";
import ApiResponse from "../utils/ApiResponse.util.js";
import CustomError from "../utils/CustomError.util.js";
import { generateToken } from "../utils/jwt.util.js";
import { sendEmail } from "../utils/nodemailer.util.js";
import {
  verificationEmail,
  resetPasswordEmail,
} from "../utils/emailTemplate.util.js";

//! frontend url comes from env now, hardcoded localhost breaks the moment we deploy
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

//~ same cookie options everywhere, so logout actually clears what login sets
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// register user
export const userRegister = asyncHandler(async (req, res, next) => {
  const { username, email, password, contactNumber } = req.body;

  const existingUser = await userModel.findOne({ email });
  if (existingUser) {
    return next(new CustomError(409, "User already exists"));
  }

  // create user
  const newUser = new userModel({
    username,
    email,
    password,
    contactNumber,
  });

  const emailVerificationToken = newUser.generateEmailVerificationToken();
  await newUser.save();

  const verification_url = `${CLIENT_URL}/email-verify/${emailVerificationToken}`;

  //! send a mail -->
  await sendEmail(
    email,
    "Verify your WriteHub account",
    `Open this link to verify your email: ${verification_url}`,
    verificationEmail(email, verification_url, emailVerificationToken)
  );

  new ApiResponse(201, "User registered successfully", newUser).send(res);
});

//verifyEmail
export const verifyEmail = asyncHandler(async (req, res, next) => {
  const { emailToken } = req.params;

  const hashedEmailToken = crypto
    .createHash("sha256")
    .update(emailToken)
    .digest("hex");

  const user = await userModel.findOne({
    emailVerificationToken: hashedEmailToken,
    emailVerificationTokenExpiry: { $gt: Date.now() },
  });

  //! needs the return, without it the code below runs on a null user and throws
  if (!user) return next(new CustomError(400, "token Expired"));

  if (user.isVerified) return next(new CustomError(400, "user already verified"));

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpiry = undefined;
  await user.save();

  new ApiResponse(200, "email verified successfully").send(res);
});

export const resendEmailVerificationLink = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const existingUser = await userModel.findOne({ email });
  if (!existingUser) {
    return next(new CustomError(404, "No account found with this email"));
  }

  if (existingUser.isVerified) {
    return next(new CustomError(400, "email already verified"));
  }

  const emailVerificationToken = existingUser.generateEmailVerificationToken();
  await existingUser.save();

  const verification_url = `${CLIENT_URL}/email-verify/${emailVerificationToken}`;

  //! send a mail -->
  await sendEmail(
    email,
    "Verify your WriteHub account",
    `Open this link to verify your email: ${verification_url}`,
    verificationEmail(email, verification_url, emailVerificationToken)
  );

  new ApiResponse(200, "Email Verification Link Sent Successfully").send(res);
});

// login user
export const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const existingUser = await userModel.findOne({ email });

  //~ same message for wrong email and wrong password, so nobody can guess which emails exist
  if (!existingUser) {
    return next(new CustomError(400, "Invalid email or password"));
  }

  const isMatch = await existingUser.comparePassword(password);
  if (!isMatch) {
    return next(new CustomError(400, "Invalid email or password"));
  }

  //! otherwise the whole email verification flow is pointless
  if (!existingUser.isVerified) {
    return next(
      new CustomError(403, "Please verify your email before logging in")
    );
  }

  const token = generateToken(existingUser._id);
  res.cookie("token", token, cookieOptions);

  new ApiResponse(200, "user logged in successfully", existingUser).send(res);
});

// current User
//~ this is for frontend --> check the success, if true means logged in, else not logged in then redirect client to login page or home page
export const currentUser = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// logOut user
export const logoutUser = asyncHandler(async (req, res, next) => {
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  new ApiResponse(200, "user logged out successfully").send(res);
});

// update User
export const updateProfile = asyncHandler(async (req, res, next) => {
  //! never pass req.body straight in, someone can send role:"admin" or isVerified:true
  const { username, contactNumber } = req.body;

  const updateUser = await userModel.findByIdAndUpdate(
    req.user._id,
    { username, contactNumber },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updateUser) return next(new CustomError(404, "user not found "));

  new ApiResponse(200, "User updated successfully", updateUser).send(res);
});

// update Password
export const updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, password } = req.body;

  const existingUser = await userModel.findById(req.user._id);
  if (!existingUser) return next(new CustomError(404, "user not found"));

  //! must confirm the old password, otherwise a stolen cookie = account takeover
  const isMatch = await existingUser.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new CustomError(400, "Current password is incorrect"));
  }

  if (currentPassword === password) {
    return next(
      new CustomError(400, "New password must be different from the old one")
    );
  }

  existingUser.password = password;
  await existingUser.save();

  new ApiResponse(200, "password updated successfully").send(res);
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const existingUser = await userModel.findOne({ email });
  if (!existingUser) return next(new CustomError(404, "Email Not Found"));

  const resetPasswordToken = existingUser.generateResetPasswordToken();
  await existingUser.save();

  const resetPassword_url = `${CLIENT_URL}/reset-password/${resetPasswordToken}`;

  await sendEmail(
    email,
    "Reset your WriteHub password",
    `Open this link to reset your password: ${resetPassword_url}`,
    resetPasswordEmail(email, resetPassword_url, resetPasswordToken)
  );

  new ApiResponse(200, "Reset Password Link Sent Successfully").send(res);
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { resetPasswordToken } = req.params;

  const resetPasswordTokenHashed = crypto
    .createHash("sha256")
    .update(resetPasswordToken)
    .digest("hex");

  const existingUser = await userModel.findOne({
    passwordResetToken: resetPasswordTokenHashed,
    passwordResetTokenExpiry: { $gt: Date.now() },
  });

  if (!existingUser) return next(new CustomError(400, "Token Expired"));

  existingUser.password = req.body.password;
  //~ burn the token so the same link can't be reused
  existingUser.passwordResetToken = undefined;
  existingUser.passwordResetTokenExpiry = undefined;
  await existingUser.save();

  new ApiResponse(200, "Password Reset Successfully").send(res);
});
