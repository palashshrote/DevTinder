import jsonwebtoken from "jsonwebtoken";
import userModel from "../model/user.js";
export const adminAuth = (req, res, next) => {
  const token = "dxyz";
  if (token === "xyz") next();
  else res.status(401).send("Unauthorized");
};

export const userAuth = async (req, res, next) => {
  try {
    const cookies = req.cookies;
    const token = cookies.token;
    if(!token) throw new Error("Token isn't valid");

    const isValidToken = await jsonwebtoken.verify(
      token,
      process.env.TOKEN_SECRET,
    );
    const { _id } = isValidToken;
    const user = await userModel.findById(_id);
    if (!user) throw new Error("Unauthorized");
    req.user = user;
    next();
  } catch (err) {
    res.status(401).send(err.message);
  }
};
  
export const verifyUser = async(req, res, next) => {
  try {
    const currentEnteredPassword = req.body.password;
    //match the password
    const match = await req.user.verifyPassword(currentEnteredPassword);
    if(!match) {
      throw new Error("Old password didn't matched");
    } 
    next();

  } catch (err) {
    res.status(401).send(err.message);
  }
}