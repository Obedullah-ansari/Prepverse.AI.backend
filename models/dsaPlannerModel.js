import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  link: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    required: true,
  },
  isCompleted: { type: Boolean, default: false },
  timeLimit: { type: Number, default: 0 },
});

const daySchema = new mongoose.Schema({
  TimeSpentPerDay: { type: Number, default: 0 },
  dayNumber: { type: Number, required: true },
  dayDate: { type: Date, required: true, default: Date.now },
  dayCompleted: { type: Boolean, default: false },
  weekEnds: { type: Boolean, default: false },
  questions: [questionSchema],
});

const dsaSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  startDuration: { type: Date, default: Date.now },
  targetDuration: { type: Date, default: Date.now },
  targetPlatform: { type: String, default: "codingInterview" },
  currentLevel: { type: String, default: "beginner" },
  weakTopics: { type: [String], default: [] },
  hasRestDays: { type: Boolean, default: true },
  intensity: { type: String, default: "easy" },
  weeklyPlan: [daySchema],
});

const DSA = mongoose.model("DSA", dsaSchema);
export default DSA;
