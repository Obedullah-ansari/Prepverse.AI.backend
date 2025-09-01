import DsaProgress from "../models/dsaProgressModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import DSA from "../models/dsaPlannerModel.js";

export const dailyUpadteHandeler = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const {
    iscompleted,
    totalQuestionDone,
    totalEasyQuestion,
    totalMediumQuestion,
    totalHardQuestion,
    estimatedTime,
    timeTaken,
    questionCompletedInfo,
    totalDailyQuestions,
  } = req.body;

  let userProgress = await DsaProgress.findOne({ userid: userId });
  let dsaPlanner = await DSA.findOne({ userid: userId });

  if (!dsaPlanner) return next(new AppError("No DSA planner exists", 404));

  if (!userProgress) {
    userProgress = await DsaProgress.create({ userid: userId });
  }

  const todayDateOnly = new Date("2025-06-01").toISOString().split("T")[0];

  const todayDay = dsaPlanner.weeklyPlan.find((day) => {
    const dayDateOnly = new Date(day.dayDate).toISOString().split("T")[0];
    return dayDateOnly === todayDateOnly;
  });

  if (!todayDay) return next(new AppError("No entry for today", 404));

  todayDay.dayCompleted = iscompleted;

  Object.keys(questionCompletedInfo).forEach((title) => {
    const question = todayDay.questions.find((q) => q.title === title);
    if (question) {
      question.isCompleted = true;
    }
  });

  // Update totalQuestionsCoutEntirePlan correctly
  const lastWeek =
    userProgress.weeklyProgress[userProgress.weeklyProgress.length - 1];

  lastWeek.expectedTimePerDay.push(estimatedTime);
  lastWeek.timeSpentPerDay.push(timeTaken);
  lastWeek.dailyDiffcultyQuestionCount = {
    easy: (lastWeek.dailyDiffcultyQuestionCount?.easy || 0) + totalEasyQuestion,
    medium:
      (lastWeek.dailyDiffcultyQuestionCount?.medium || 0) + totalMediumQuestion,
    hard: (lastWeek.dailyDiffcultyQuestionCount?.hard || 0) + totalHardQuestion,
  };
  lastWeek.totalQuestionPerDay = totalDailyQuestions;
  lastWeek.questionsCompleteCoutPerDay = totalQuestionDone;
  const totalCountThisWeek =
    lastWeek.totalDiffcultyQuestionPerWeek.easy +
    lastWeek.totalDiffcultyQuestionPerWeek.medium +
    lastWeek.totalDiffcultyQuestionPerWeek.hard;

  userProgress.totalQuestionsCoutEntirePlan = totalCountThisWeek;

  await dsaPlanner.save();
  await userProgress.save();

  res.status(200).json({
    message: "Daily progress saved successfully",
  });
});

export const getDailyProgressInformation = catchAsync(
  async (req, res, next) => {
    const userId = req.user.id;

    const dailyProgressData = await DsaProgress.findOne({ userid: userId });

    if (!dailyProgressData)
      next(new AppError("no user dailyprogress found with this id", 404));

    res.status(200).json({
      dailyProgressData,
    });
  }
);
