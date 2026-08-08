import express from "express";
import { validateSignUpData, validateLoginData } from "../utils/validation.js";
import bcrypt from "bcrypt";
import userModel from "../model/user.js";

export const authRouter = express.Router();

//signup creating user
authRouter.post("/signup", async (req, res) => {
  try {
    validateSignUpData(req);
    const { firstName, lastName, emailId, password, age, gender } = req.body;

    const hashedPassword = await bcrypt.hash(password, 5);
    const newUser = new userModel({
      firstName,
      lastName,
      emailId,
      password: hashedPassword,
      age,
      gender,
    });
    // const newUser = new userModel(req.body);
    await newUser.save();
    res.send("User added successfully");
  } catch (err) {
    res.status(400).json({
      error: err.message,
      message: "Error creating user",
    });
  }
});

//user logout
authRouter.get("/logout", async(req, res) => {
    res.clearCookie("token");
    res.send("User logged out successfully");
});

//user login 
authRouter.post("/login", async (req, res)=> {
  try {
    validateLoginData(req);
    const {emailId, password} = req.body;

    //find user having emailId
    const user = await userModel.findOne({emailId: emailId});
    if(!user) {
      throw new Error("User doesn't exists");
    }
    //match the password
    const match = await user.verifyPassword(password);
    if(!match) {
      throw new Error("Incorrect password");
    } else {
      const token = await user.getJWT();
      
      res.cookie("token", token);
      res.send("User logged in successfully");
    }
  } catch (err) {
    res.status(400).json({
      message: err.message
    });
  }
});

//forgot password
authRouter.post("/forgotPassword", async (req, res)=> {
  try {
    //send email for reset password
    
  } catch (err) {

  }
});