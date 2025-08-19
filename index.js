// index.js
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import contactRoutes from "./routes/contactRoute.js";
import cors from "cors";
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", contactRoutes);

const PORT = process.env.PORT || 5000;
app.get("/", (req, res) => {
  res.send("App is running");
});

app.get("/blogger-feed", async (req, res) => {
  try {
    const response = await fetch(
      "https://alfastack.blogspot.com/feeds/posts/default?alt=json"
    );
    const data = await response.json(); // Or .json() depending on the feed format
    res.send(data);
  } catch (error) {
    console.error("Error fetching Blogger feed:", error);
    res.status(500).send("Error fetching feed");
  }
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port: ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
