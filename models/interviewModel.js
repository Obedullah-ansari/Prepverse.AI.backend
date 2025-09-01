import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({
  userid: {
    type: String,
    required: true,
  },
  InterviewQuestions: [
    {
      question: {
        type: String,
        required: true,
      }
    },
  ],
    userAnswer: [{ ans: { type: String } }],
});

const Interview = mongoose.model("Interview", interviewSchema);
export default Interview;