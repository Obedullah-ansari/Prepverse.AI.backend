import Quizz from "../models/quizzmodel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { quizGenerationPrompt } from "../utils/Prompt.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
export const QuizzGeneration = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { difficulty, questionCount, subjects, purpose } = req.body;

  // console.log(difficulty, questionCount, subjects, purpose);

  const prompt = quizGenerationPrompt({
    difficulty,
    questionCount,
    subjects,
    purpose,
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

  const rawText = await result.response.text();
  const cleanedText = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/, "")
    .trim();

  const parsedJSON = JSON.parse(cleanedText);

  let newQuizz = await Quizz.findOne({ userid: userId });
  if (!newQuizz) {
    newQuizz = await Quizz.create({ userid: userId });
    newQuizz.quizzData.push(parsedJSON);
  } else {
    newQuizz.quizzData.push(parsedJSON);
  }

  await newQuizz.save();

  res.status(200).json({
    message: "success",
  });
});

export const getQuizz = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const quizz = await Quizz.findOne({ userid: userId });

  if (!quizz) {
    return next(new AppError("No quizz found for this user", 404));
  }

  res.status(200).json({
    status: "success",
    quizzData: quizz.quizzData,
  });
});

export const submitQuizz = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const submitquizdata = req.body;

  const updateQuizData = await Quizz.findOne({ userid: userId });
  if (!updateQuizData) {
    return next(new AppError("No quizz found for this user", 404));
  }
  const quizArray =
    updateQuizData.quizzData[updateQuizData.quizzData.length - 1];

  quizArray.forEach((quizQuestion, index) => {
    quizQuestion.userAnswer = submitquizdata[index];
  });

  updateQuizData.quizzData[updateQuizData.quizzData.length - 1] = quizArray;

  await updateQuizData.save();
  res.status(200).json({
    status: "success",
    message: "Quiz submitted successfully",
  });
});
