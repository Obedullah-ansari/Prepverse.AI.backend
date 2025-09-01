import mongoose from "mongoose";

const quizzSchema = new mongoose.Schema({
  userid: { type: String, require: true },
  quizzData: [
    [
      {
        question: { type: String },
        questionsOptions: [
          {
            type: String,
          },
        ],
        correctAnswere: { type: String },
        explanation: { type: String },
        userAnswer: { type: String, default: undefined },
      },
    ],
  ],
  
});

const Quizz = mongoose.model("Quizz", quizzSchema);
export default Quizz;
