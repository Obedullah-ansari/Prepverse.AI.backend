import mongoose from "mongoose";

const dsaProgSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  totalWeeks: { type: Number, default: 12 },
  weekLeft: { type: Number, default: 12 },
  totalDiffcultyQuestionEntirePlan: {
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 },
  },
  totalQuestionsCoutEntirePlan: { type: Number, default: 0 },
  skippedDays: { type: Number, defaul: 0 },

  weeklyProgress: [
    {
      weekNumber: { type: Number, default: 0 },
      totalDiffcultyQuestionPerWeek: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 },
      },
      totalTimeSpentPerWeek: { type: Number, default: 0 },
      totalQuestionsCoutPerWeek: { type: Number, default: 0 },
      expectedTimePerDay: [Number],
      timeSpentPerDay: [Number],
      totalQuestionDoneTillNow :{type :Number , default : 0},
      questionsCompleteCoutPerDay: { type: Number, default: 0 },

      dailyDiffcultyQuestionCount: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 },
      },
      totalQuestionPerDay: { type: Number, default: 0 },
    },
  ],
});

const DsaProgress = mongoose.model("DsaProgress", dsaProgSchema);

export default DsaProgress;
