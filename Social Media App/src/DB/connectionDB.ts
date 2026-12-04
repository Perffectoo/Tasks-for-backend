import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";

const ConnectionDB = async () => {
  await mongoose
    .connect(DB_URI)
    .then(() => {
      console.log("DB connected successfully");
    })
    .catch((err) => {
      console.log("DB connection failed", err);
    });
};
export default ConnectionDB;