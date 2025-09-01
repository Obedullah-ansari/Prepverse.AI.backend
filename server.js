import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import server from "./app.js";
const PORT = process.env.PORT || 4000;

const DB = process.env.DATABASE.replace(
  "<password>",
  process.env.DATABASE_PASSWORD
);

mongoose.connect(DB).then(() => console.log("Database is connected"));

server.listen(PORT, () => console.log("Server running on port 4000"));
