import express from "express";
import connectDB from "./config/database.js";
import userModel from "./model/user.js";
import { validateSignUpData, validateLoginData } from "./utils/validation.js";
import bcrypt from "bcrypt";
import {userAuth} from "./middleware/auth.js";
import cookieParser from "cookie-parser";
import jsonwebtoken from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const port = 3000;
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

//signup creating user
app.post("/signup", async (req, res) => {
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
//user login 
app.post("/login", async (req, res)=> {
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
//profile
app.get("/profile", userAuth, async(req, res) => {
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

app.post("/sendConnectionRequest", userAuth, async (req, res)=> {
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
//findone
app.post("/users", async (req, res) => {
  try {
    const user = await userModel.findOne({ emailId: req.body.emailId });
    if (!user) throw new Error("User not found");
    res.send(user);
  } catch (err) {
    // res.status(400).send("Error fetching users", err.message);
    res.status(400).json({
      error: err.message,
      message: "Error fetching users",
    });
  }
});
//findby ID
app.get("/users/:id", async (req, res) => {
  console.log(req.params);
  try {
    const user = await userModel.findById(req.params.id);
    if (!user) throw new Error("User does not exist");
    res.send(user);
  } catch (e) {
    res.status(400).json({
      error: e.message,
      message: "Error fetching users",
    });
  }
});

//feed api
app.get("/feed", async (req, res) => {
  try {
    const users = await userModel.find({});
    console.log(users);
    res.send(users);
  } catch (err) {
    res.status(400).send("Error fetching users");
  }
});

//delete user
app.delete("/delete/:id", async (req, res) => {
  try {
    const { inputPassword } = req.body;
    const user = await userModel.findById(req.params.id);
    if (!user) {
      throw new Error("User does not exist");
    }

    const match = await bcrypt.compare(inputPassword, user.password);
    if (match) {
      const result = await user.deleteOne();
      if (!result) {
        throw new Error("unable to delete user");
      }
      return res.send("User deleted successfully");
    } else {
      return res.status(400).send("Password does not match");
    }
  } catch (err) {
    res.status(400).send(err.message);
  }
});

//patch update
app.patch("/users/:id", async (req, res) => {
  const ALLOWED_UPDATES = [
    "firstName",
    "lastName",
    "password",
    "about",
    "skills",
    "photoUrl",
  ];
  const safeUpdateData = {};
  const rejectedFields = [];

  Object.keys(req.body).forEach((key) => {
    if (ALLOWED_UPDATES.includes(key)) {
      safeUpdateData[key] = req.body[key];
    } else {
      rejectedFields.push(key);
    }
  });

  if (Object.keys(safeUpdateData).length === 0) {
    return res.status(400).json({
      message: "The fields you want to update are not allowed",
    });
  }
  const updateQuery = {};
  if (safeUpdateData.skills) {
    updateQuery.$addToSet = { skills: { $each: safeUpdateData.skills } };
    delete safeUpdateData.skills;
  }
  if (Object.keys(safeUpdateData).length > 0) {
    updateQuery.$set = safeUpdateData;
  }

  try {
    const user = await userModel.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (safeUpdateData.skills) {
      const combinedSkills = [
        ...new Set([...user.skills, ...safeUpdateData.skills]),
      ];
      if (combinedSkills.length > 10) {
        return res.status(400).json({
          message: `update failed: Adding these skillks exceeds the maximum limit of 10`,
        });
      }
      user.skills = combinedSkills;
      delete safeUpdateData.skills;
    }
    Object.keys(safeUpdateData).forEach((key) => {
      user[key] = safeUpdateData[key];
    });

    const result = await user.save();

    if (rejectedFields.length > 0) {
      return res.status(200).json({
        message: `Updated successfully, but ignored rejected fields: ${rejectedFields.join(", ")}`,
        user: result,
      });
    }
    return res.status(200).json({
      message: "All fields updated successfully",
      user: result,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});
//delete by id
app.delete("/users/:id", async (req, res) => {
  try {
    const result = await userModel.findByIdAndDelete(req.params.id);
    console.log("Result: ", result);
    if (!result) {
      throw new Error("User not found");
    }
    res.send("User deleted successfully");
  } catch (err) {
    res.status(400).json({
      error: err.message,
      message: "Error deleting user",
    });
  }
});

//delete all
app.get("/deleteAll", async (req, res) => {
  try {
    await userModel.deleteMany({});
    // console.log('Data deleted successfully');
    res.send("Data deleted successfully");
  } catch (err) {
    res.status(400).send("Error deleting data");
  }
});

connectDB().then(() => {
  app.listen(port, () => console.log(`app listening on port ${port}!`));
});

//updateone
app.patch("/update", async (req, res) => {
  try {
    const result = await userModel.updateOne(
      { emailId: req.body.emailId },
      { skills: req.body.skills, gender: req.body.gender },
      { runValidators: true, returnDocument: "after" },
    );
    console.log("MatchedCount: ", result.matchedCount);
    console.log("ModifiedCount: ", result.modifiedCount);
    console.log("Acknowledged: ", result.acknowledged);
    console.log("UpsertedId: ", result.upsertedId);
    console.log("UpsertedCount: ", result.upsertedCount);
    if (result.modifiedCount === undefined || result.modifiedCount === 0) {
      return res.status(200).json({ message: "User not updated" });
    }
    if (result.matchedCount === undefined || result.matchedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User updated successfully" });
  } catch (err) {
    res.status(400).json({
      error: err.message,
      message: "Error updating user",
    });
  }
});
