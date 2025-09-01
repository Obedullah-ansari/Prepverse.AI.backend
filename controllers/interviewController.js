import PdfParse from "pdf-parse/lib/pdf-parse.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Interview from "../models/interviewModel.js";
import { myprompt } from "../utils/Prompt.js";
import fetch from "node-fetch";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const uploadFile = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  if (!userId) {
    return next(new AppError("No user exist with this ID ", 400));
  }

  if (!req.file) {
    return next(new AppError("Please upload a file", 400));
  }

  const data = await PdfParse(req.file.buffer);

  const prompt = `${data.text}${myprompt} `;

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const result = await model.generateContent(prompt);
  const generatedText = result.response.text();

  const interviewQuestions = [];

  const questionBlocks = generatedText
    .split(/Q\d+\.\s*/) // split on Q<number>.
    .filter(Boolean); // remove any empty strings

  questionBlocks.forEach((questionText) => {
    const question = questionText.trim();
    interviewQuestions.push({ question });
  });

  console.log(interviewQuestions);

  await Interview.create({
    userid: userId,
    InterviewQuestions: interviewQuestions,
  });

  res.status(200).json({
    message: "Interview questions saved successfully",
  });
});

export const getInterviewDetails = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  if (!userId) {
    return next(new AppError("No user exist with this ID ", 400));
  }

  const interviewQuestions = await Interview.findOne({ userid: userId });

  if (!interviewQuestions) {
    return next(new AppError("No interview details found for this user", 404));
  }

  res.status(200).json({
    interviewQuestions: interviewQuestions.InterviewQuestions,
  });
});

export const userAnswer = catchAsync(async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    const audioBuffer = req.file.buffer;
    const uploadResponse = await fetch("https://api.assemblyai.com/v2/upload", {
      method: "POST",
      headers: {
        authorization: process.env.VOICE,
        "transfer-encoding": "chunked",
      },
      body: audioBuffer,
    });

    const uploadData = await uploadResponse.json();
    const audio_url = uploadData.upload_url;

    const transcriptResponse = await fetch(
      "https://api.assemblyai.com/v2/transcript",
      {
        method: "POST",
        headers: {
          authorization: process.env.VOICE,
          "content-type": "application/json",
        },
        body: JSON.stringify({ audio_url }),
      }
    );

    const transcriptData = await transcriptResponse.json();

    // 3. Poll until transcription is completed
    let transcriptionResult = null;
    while (true) {
      const pollingResponse = await fetch(
        `https://api.assemblyai.com/v2/transcript/${transcriptData.id}`,
        {
          headers: { authorization: process.env.VOICE },
        }
      );
      const pollingData = await pollingResponse.json();

      if (pollingData.status === "completed") {
        transcriptionResult = pollingData.text;
        break;
      } else if (pollingData.status === "failed") {
        throw new Error("Transcription failed");
      }

      // Wait 2 seconds before checking again
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    // 4. Save the text to your database
    await Interview.findOneAndUpdate(
      { userid: req.user.id },
      { $push: { userAnswer: { ans: transcriptionResult } } },
      { new: true }
    );

    res.status(200).json({ message: "Success", text: transcriptionResult });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to process audio" });
  }
});
