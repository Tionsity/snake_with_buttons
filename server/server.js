import express from "express";
import cors from "cors";
import { Resend } from "resend";
import connectDB from "./db.js";
import Score from "./models/Score.js";

const app = express();
const PORT = 3001;
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());

connectDB();

app.post("/api/scores", async (req, res) => {
  try {
    const { level, average } = req.body;

    const savedScore = await Score.create({
      level,
      average: Number(average),
    });

    const allScores = await Score.find().sort({
      level: -1,
      average: -1,
      createdAt: 1,
    });

    const place = allScores.findIndex((score) => {
      return score._id.equals(savedScore._id);
    });
    const ranking = place + 1;

    res.status(201).json({
      success: true,
      score: savedScore,
      place: ranking,
    });
  } catch (error) {
    console.error("Could not save score:", error);

    res.status(500).json({
      success: false,
      message: "Could not save score",
    });
  }
});

app.get("/api/scores", async (req, res) => {
  try {
    const topScores = await Score.find({ status: "approved" })
      .sort({ level: -1, average: -1, createdAt: 1 })
      .limit(3);

    res.json({
      success: true,
      scores: topScores,
    });
  } catch (error) {
    console.error("Could not fetch top scores:", error);

    res.status(500).json({
      success: false,
      message: "Could not fetch top scores",
    });
  }
});

app.get("/api/rankings", async (req, res) => {
  try {
    const scores = await Score.find()
      .select("level average -_id")
      .sort({ level: -1, average: -1 })
      .lean();

    const rankings = scores.map((score) => [score.level, score.average]);

    res.json(rankings);
  } catch (error) {
    console.error("Could not fetch rankings:", error);

    res.status(500).json({
      success: false,
      message: "Could not fetch rankings",
    });
  }
});

app.post("/api/highscore", async (req, res) => {
  try {
    const { email, name, link, scoreId } = req.body;

    await Score.findByIdAndUpdate(scoreId, {
      name,
      link,
      status: "pending",
    });

    const { data, error } = await resend.emails.send({
      from: "Snake With Buttons <contact@tionsity.dev>",
      to: [email],
      subject: "High-score submission received",
      html: `
        <h2>Heck ya!</h2>
        <p>Hi ${name}!</p>
        <p>Your high-score submission has been received and is pending review.</p>
        <p>YE CRETIN!</p>
      `,
    });
    await resend.emails.send({
      from: "Snake With Buttons <contact@tionsity.dev>",
      to: "contact@tionsity.dev",
      subject: "Nytt high-score",
      html: `
        <h2>En ny person har gjort en viss sak</h2>
        <p>Vi har en ny topp-trea som heter ${name}!</p>
        <p>Dags att gå in på MongoDB och leta efter ID ${scoreId}</p>
        <p>Sedan mejlar du till ${email}</p>
        <p>YE CRETIN!</p>
      `,
    });

    if (error) {
      console.error("Resend error:", error);

      return res.status(500).json({
        success: false,
        message: "Could not send email",
      });
    }

    res.json({
      success: true,
      emailData: data,
    });
  } catch (error) {
    console.error("Could not process high-score:", error);

    res.status(500).json({
      success: false,
      message: "Could not process high-score",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
