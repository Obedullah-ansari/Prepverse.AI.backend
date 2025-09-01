import express from "express";
import { QuizzGeneration, getQuizz ,submitQuizz} from "../controllers/quizzController.js";
import * as authController from "../controllers/authController.js";

const quizzRoutes = express.Router();

quizzRoutes
  .get("/getquiz", authController.authProtected, getQuizz)
  .post("/quizform", authController.authProtected, QuizzGeneration)
  .post("/submitquiz", authController.authProtected, submitQuizz);

export default quizzRoutes;
