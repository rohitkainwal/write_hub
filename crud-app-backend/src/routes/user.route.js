import { Router } from "express";
import {
  userRegister,
  loginUser,
  logoutUser,
  currentUser,
  updateProfile,
  verifyEmail,
  updatePassword,
  resetPassword,
  forgotPassword,
  resendEmailVerificationLink,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  updatePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  resendEmailVerificationLinkSchema,
} from "../validators/user.validator.js";

const router = Router();

//! public routes
router.post("/register", validate(registerSchema), userRegister);
router.post("/login", validate(loginSchema), loginUser);
router.get("/verify-email/:emailToken", verifyEmail);
router.post("/resend-email-link", validate(resendEmailVerificationLinkSchema), resendEmailVerificationLink);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
//~ removed the GET version of reset-password, it hit the same handler with an empty body
router.post("/reset-password/:resetPasswordToken", validate(resetPasswordSchema), resetPassword);

//! protected routes --> authenticate first, then validate the body
router.post("/logout", authenticate, logoutUser);
router.get("/currentUser", authenticate, currentUser);
router.patch("/updateProfile", authenticate, validate(updateProfileSchema), updateProfile);
router.patch("/updatePassword", authenticate, validate(updatePasswordSchema), updatePassword);

export default router;
