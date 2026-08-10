import mongoose from "mongoose";

const scoreSchema = new mongoose.Schema({
  level: Number,
  average: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  status: String,
  name: String,
  link: String,
});

const Score = mongoose.model("Score", scoreSchema);

export default Score;
