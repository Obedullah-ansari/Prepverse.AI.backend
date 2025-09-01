import express from "express";
import * as authController from "../controllers/authController.js";

const authRoutes = express.Router();

authRoutes
  .post("/signup", authController.signup)
  .post("/verifyemail", authController.verifyEmail)
  .post("/googleauth", authController.googleLogin)
  .post("/login", authController.login)
  .post("/forgetpassword", authController.forgetPassword)
  .patch("/resetpassword/:token", authController.resetPassword)
  .get("/resetpassword/:token", authController.renderResetPasswordPage);

export default authRoutes;
