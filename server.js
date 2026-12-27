import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import routes from "./routes.js";

if (!process.env.JWT_SECRET) {
  console.error("Please set JWT_SECRET in the .env file");
  process.exit(1);
}

const app = express();
const origins = [
  ...(process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:3000,http://localhost:3001").split(","),
  "https://localhost", // Android app (Capacitor)
  "http://localhost",
  "capacitor://localhost", // iOS app (Capacitor)
];
app.use(cors({ origin: origins }));
app.use(express.json({ limit: "4mb" }));
app.use("/api", routes);

app.use((err, req, res, next) => {
  const bad = ["ValidationError", "CastError"].includes(err.name);
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : "Server error" });
});

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/school_management");
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));

export default app; // needed when deployed on Vercel
