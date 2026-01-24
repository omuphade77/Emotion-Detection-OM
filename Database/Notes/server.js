import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
// ---- NOTE SCHEMA ----
const noteSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    }
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

// ---- DATABASE CONNECT ----
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ⭐"))
  .catch((err) => console.log(err));

// ---- CREATE NOTE (POST) ----
app.post("/notes", async (req, res) => {
  try {
    const { content, userId } = req.body;
    const note = await Note.create({ content, userId });
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- GET ALL NOTES (GET) ----
app.get("/notes", async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.query.userId });

    res.json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/notes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Note.findByIdAndDelete(id);
    res.json({ success: true, message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- SERVER RUN ----
app.listen(5000, () => console.log("Server running on port 5000"));
