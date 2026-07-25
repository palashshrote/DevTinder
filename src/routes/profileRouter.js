import express from "express";
import {userAuth} from "../middleware/auth.js";

export const profileRouter = express.Router();

//profile
profileRouter.get("/profile", userAuth, async(req, res) => {
  try {
    const {user} = req;
    if(!user) {
      throw new Error("User not found");
    }
    res.send(user);
  } catch (err) {
    res.status(400).send("Error: ", err.message);
  }
});