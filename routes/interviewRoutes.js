import express from "express";
import multer from "multer";
import * as interviewController from "../controllers/interviewController.js";
import * as authController from "../controllers/authController.js";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const uploadMiddleware = upload.single("file");
const uploadFile = upload.single("audio");
const interviewRoutes = express.Router();

interviewRoutes
  .post("/upload", authController.authProtected, uploadMiddleware, interviewController.uploadFile)
  .get(
    "/interviewdetails/:userId",
    authController.authProtected,
    interviewController.getInterviewDetails
  )
  .post(
    "/useranswer",
    authController.authProtected,
    uploadFile,
    interviewController.userAnswer
  );

export default interviewRoutes;
