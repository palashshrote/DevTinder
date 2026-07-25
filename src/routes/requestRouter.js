import express from "express";
import {userAuth} from "../middleware/auth.js";
export const requestRouter = express.Router();

requestRouter.post("/sendConnectionRequest", userAuth, async (req, res)=> {
  try {
    const {user} = req;
    if(!user) {
      throw new Error("User not found");
    }
    return res.send(user.firstName + " send a request");
  } catch (err) {
    res.status(400).send("Error: ", err.message);
  }
});