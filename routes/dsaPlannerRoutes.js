import express from "express";
import { InitialDsaPlanner } from "../controllers/dsaPlannerController.js";
import { getWeeklyPlanner } from "../controllers/dsaPlannerController.js";
import { dailyUpadteHandeler } from "../controllers/dsaProgressController.js";
import { getDailyProgressInformation } from "../controllers/dsaProgressController.js";
import { weeklyDsaPlanner } from "../controllers/dsaPlannerController.js";
import * as authController from "../controllers/authController.js";

const dsaPlannerRoutes = express.Router();

dsaPlannerRoutes
  .post("/dsaform", authController.authProtected, InitialDsaPlanner)
  .get("/getweeklyplan", authController.authProtected, getWeeklyPlanner)
  .post("/dailyprogress", authController.authProtected, dailyUpadteHandeler)
  .get(
    "/dailyprogressinfo",
    authController.authProtected,
    getDailyProgressInformation
  )
  .post("/weeklyplanupdate", authController.authProtected, weeklyDsaPlanner);

export default dsaPlannerRoutes;
