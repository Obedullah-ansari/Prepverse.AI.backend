import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { dsaPlannerPrompt } from "../utils/Prompt.js";
import { weeklyDsaPlannerPrompt } from "../utils/Prompt.js";
import DSA from "../models/dsaPlannerModel.js";
import DsaProgress from "../models/dsaProgressModel.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const calucationHelper = (startDuration, targetDuration, intensity) => {
  const startDate = new Date(startDuration);
  let targetDate;
  const match = targetDuration.match(/(\d+)\s*(day|month)s?/i);

  if (match) {
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    targetDate = new Date(startDate);
    switch (unit) {
      case "day":
        targetDate.setDate(targetDate.getDate() + value);
        break;
      case "month":
        targetDate.setMonth(targetDate.getMonth() + value);
        break;
      default:
        targetDate = new Date(NaN);
    }
    // Calculate total days and weeks
    const totalDays = Math.ceil(
      (targetDate - startDate) / (1000 * 60 * 60 * 24)
    );
    const weeksLeft = Math.ceil(totalDays / 7);

    return {
      totalWeeks: weeksLeft,
      weekLeft: weeksLeft,
      targetDuration: targetDate,
    };
  }
};

export const InitialDsaPlanner = catchAsync(async (req, res, next) => {
  const {
    startDuration,
    targetDuration,
    targetPlatform,
    currentLevel,
    preferredLanguage,
    weakTopics,
    hasRestDays,
    intensity,
  } = req.body;


  const userId = req.user.id;

  // 1. Get plan duration and related info
  const calculated = calucationHelper(startDuration, targetDuration, intensity);

  // 2. Save initial plan setup to DB
  const newDsaPlan = await DSA.create({
    userid: userId,
    startDuration,
    targetDuration,
    targetPlatform,
    currentLevel,
    weakTopics,
    hasRestDays,
    intensity,
    targetDuration: calculated.targetDuration,
  });

  //update progress model
  const response = await DsaProgress.findOne({ userid: userId });
  if (!response) {
    DsaProgress.create({
      userid: userId,
      totalWeeks: calculated.totalWeeks,
      weekLeft: calculated.weekLeft,
    });
  }

  // 3. Prepare prompt for Gemini
  const prompt = dsaPlannerPrompt({
    startDuration,
    targetDuration,
    currentWeekPointer: 0,
    targetPlatform,
    currentLevel,
    preferredLanguage,
    weakTopics,
    hasRestDays,
    intensity,
  });

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);

  if (
    !result ||
    !result.response ||
    typeof result.response.text !== "function"
  ) {
    return next(new AppError("No response from AI model", 500));
  }

  // 4. Clean and parse AI response
  const rawText = await result.response.text();

  let parsedJSON;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");
    const jsonString = cleaned.slice(jsonStart, jsonEnd + 1);

    parsedJSON = JSON.parse(jsonString);
  } catch (err) {
    return next(new AppError("Failed to parse AI response to JSON", 500));
  }

  const weeklyPlan = parsedJSON.weeklyPlan;

  // Add TimeSpentPerDay & isCompleted to weeklyPlan...
  // Then 👇 add this:

  let totalEasy = 0,
    totalMedium = 0,
    totalHard = 0,
    totalQuestions = 0,
  totalEstimatedTime = 0;
  weeklyPlan.forEach((days) => {
    days.questions.forEach((q) => {
      totalQuestions++;
      if (q.difficulty === "easy") totalEasy++;
      else if (q.difficulty === "medium") totalMedium++;
      else if (q.difficulty === "hard") totalHard++;
    });
    totalEstimatedTime += Number(days.timeLimit, 10) || 0;
  });

  let userProgress = await DsaProgress.findOne({ userid: userId });
  if (!userProgress) {
    userProgress = await DsaProgress.create({ userid: userId });
  }

  const initialWeekProgress = {
    weekNumber: userProgress.weeklyProgress.length + 1,
    totalDiffcultyQuestionPerWeek: {
      easy: totalEasy,
      medium: totalMedium,
      hard: totalHard,
    },
    totalTimeSpentPerWeek: totalEstimatedTime,
    totalQuestionsCoutPerWeek: totalQuestions,
  };

  userProgress.weeklyProgress.push(initialWeekProgress);

  await userProgress.save();

  // 6. Save updated plan to the existing DSA plan document
  newDsaPlan.weeklyPlan = weeklyPlan;
  await newDsaPlan.save();

  res.status(200).json({
    message: "success",
  });
});

export const getWeeklyPlanner = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const response = await DSA.findOne({ userid: userId });

  if (!response)
    next(new AppError("no weekly plan exist for this userid", 404));

  res.status(200).json({
    startDuration: response.startDuration,
    targetDate: response.targetDuration,
    weeklyPlan: response.weeklyPlan,
  });
});

// weekly Update Controller

export const weeklyDsaPlanner = catchAsync(async (req, res, next) => {
  const currentDate = req.body.currentDate;

  const userId = req.user.id;

  const newWeekPlan = await DSA.findOne({ userid: userId });

  if (!newWeekPlan) next(new AppError("no week plan exist for this user", 404));

  let previousWeekQuestion = [];
  let weekEnds = 0;
  newWeekPlan.weeklyPlan.forEach((days) => {
    days.questions.forEach((day) => {
      previousWeekQuestion.push(day.title);
    });
    if (days.weekEnds === true) weekEnds = days.dayNumber + 1;
  });

  console.log(previousWeekQuestion);

  if (!newWeekPlan)
    next(
      new AppError(
        "no data exist for this user  to generateweekly planner",
        404
      )
    );

  const prompt = weeklyDsaPlannerPrompt({
    startDuration: currentDate,
    targetPlatform: newWeekPlan.targetPlatform,
    currentLevel: newWeekPlan.currentLevel,
    weakTopics: newWeekPlan.weakTopics,
    hasRestDays: newWeekPlan.hasRestDays,
    intensity: newWeekPlan.intensity,
    previousWeekQuestion,
    dayNumber: weekEnds,
  });

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);

  if (
    !result ||
    !result.response ||
    typeof result.response.text !== "function"
  ) {
    return next(new AppError("No response from AI model", 500));
  }

  // 4. Clean and parse AI response
  const rawText = await result.response.text();
  let parsedJSON;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");
    const jsonString = cleaned.slice(jsonStart, jsonEnd + 1);

    parsedJSON = JSON.parse(jsonString);
  } catch (err) {
    return next(new AppError("Failed to parse AI response to JSON", 500));
  }

  const weeklyPlan = parsedJSON.weeklyPlan;

  let totalEasy = 0,
    totalMedium = 0,
    totalHard = 0,
    totalQuestions = 0,
    totalEstimatedTime = 0;
  weeklyPlan.forEach((days) => {
    days.questions.forEach((q) => {
      totalQuestions++;
      if (q.difficulty === "easy") totalEasy++;
      else if (q.difficulty === "medium") totalMedium++;
      else if (q.difficulty === "hard") totalHard++;
    });
    totalEstimatedTime += Number(days.timeLimit) || 0;
  });

  let userProgress = await DsaProgress.findOne({ userid: userId });
  if (!userProgress) {
    userProgress = await DsaProgress.create({ userid: userId });
  }

  const initialWeekProgress = {
    weekNumber: userProgress.weeklyProgress.length + 1,
    totalDiffcultyQuestionPerWeek: {
      easy: totalEasy,
      medium: totalMedium,
      hard: totalHard,
    },
    totalTimeSpentPerWeek: totalEstimatedTime,
    totalQuestionsCoutPerWeek: totalQuestions,
  };

  userProgress.weeklyProgress.push(initialWeekProgress);

  await userProgress.save();

  // 6. Save updated plan to the existing DSA plan document
  newWeekPlan.weeklyPlan.push(...weeklyPlan);
  await newWeekPlan.save();

  res.status(200).json({
    message: "success",
  });
});
