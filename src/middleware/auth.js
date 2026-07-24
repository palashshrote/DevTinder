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
  