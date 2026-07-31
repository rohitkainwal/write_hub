import joi from "joi";

//~ one password rule for the whole app, it used to be min 5 here but min 8 on the reset page
const passwordRule = joi
  .string()
  .min(8)
  .max(50)
  .pattern(/[a-z]/)
  .message("Password must contain at least one lowercase letter")
  .pattern(/[A-Z]/)
  .message("Password must contain at least one uppercase letter")
  .pattern(/\d/)
  .message("Password must contain at least one number")
  .required();

const emailRule = joi.string().max(50).email().required().messages({
  "string.email": "Please enter a valid email",
});

const contactNumberRule = joi
  .string()
  .length(10)
  .pattern(/^[6-9]\d{9}$/)
  .message("Invalid Mobile Number")
  .required();

export const registerSchema = joi.object({
  username: joi.string().min(5).max(50).required(),
  email: emailRule, //! this had no .email() before, "abcde" was passing
  password: passwordRule,
  contactNumber: contactNumberRule,
});

export const loginSchema = joi.object({
  email: emailRule,
  password: joi.string().required(),
});

export const updateProfileSchema = joi.object({
  username: joi.string().min(5).max(50).required(),
  contactNumber: contactNumberRule,
  //~ email is not here on purpose, changing it would need a fresh verification mail
});

export const updatePasswordSchema = joi.object({
  currentPassword: joi.string().required(),
  password: passwordRule,
});

export const forgotPasswordSchema = joi.object({
  email: emailRule,
});

export const resetPasswordSchema = joi.object({
  password: passwordRule,
});

export const resendEmailVerificationLinkSchema = joi.object({
  email: emailRule,
});
