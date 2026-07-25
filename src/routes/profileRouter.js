import express from "express";
import { userAuth, verifyUser } from "../middleware/auth.js";
import bcrypt from "bcrypt";
import validator from "validator";

export const profileRouter = express.Router();

//profile
profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const { user } = req;
    if (!user) {
      throw new Error("User not found");
    }
    res.send(user);
  } catch (err) {
    res.status(400).send("Error: ", err.message);
  }
});

//update password
profileRouter.patch(
  "/profile/password",
  userAuth,
  verifyUser,
  async (req, res) => {
    try {
      if (!validator.isStrongPassword(req.body.updatedPassword)) {
        throw new Error("Password isn't strong enough!");
      }
      const {user} = req;
      const hashedPassword = await bcrypt.hash(req.body.updatedPassword, 5);
      user.password = hashedPassword;
      const result = await user.save();
      res.clearCookie("token");
      res.status(200).send({ message: "PWD updated & user logged out" });
    } catch (err) {
      res.status(400).send({message: err.message});
    }
  },
);

//edit profile
profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  const ALLOWED_UPDATES = [
    "firstName",
    "lastName",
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
  const { user } = req;
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (safeUpdateData.skills) {
    const combinedSkills = [
      ...new Set([...user.skills, ...safeUpdateData.skills]),
    ];

    if (combinedSkills.length > 10) {
      return res.status(400).json({
        message: "Update failed: Adding these skills exceeds max limit of 10",
      });
    }
    user.skills = combinedSkills;
    delete safeUpdateData.skills;
  }

  Object.keys(safeUpdateData).forEach((key) => {
    user[key] = safeUpdateData[key];
  });
  //   console.log(user);
  //   res.send("Tesing");

  try {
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
