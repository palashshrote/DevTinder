 import express from "express";
import {userAuth} from "../middleware/auth.js";
import connectionRequestModel from "../model/connectionRequest.js";
export const requestRouter = express.Router();

requestRouter.post(
  "/request/send/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      const {user} = req;
      const fromUserId = user._id;
      const toUserId = req.params.toUserId;
      const status = req.params.status;

      const connectionRequest = new connectionRequestModel({
        fromUserId,
        toUserId,
        status
      });

      const data = await connectionRequest.save();
      res.json({
        message: "Connection request send ",
        data,
      });
    } catch (err) {
      res.status(400).json({
        error: err.message,
      });
    }
  }
);
requestRouter.post("/request/review/:status/:fromUserId",
  userAuth,
  async (req, res) => {
    try {
      const {user} = req;
      const currentUserId = user._id;
      const {status, fromUserId} = req.params;

      const allowedStatus = ["accepted", "rejected"];
      if(!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      const connectionRequest = await connectionRequestModel.findOne({
        fromUserId: fromUserId,
        toUserId: currentUserId,
        status: "interested"
      });

      if(!connectionRequest) {
        return res.status(400).json({
          message: "No connection request found"
        });
      }
      connectionRequest.status = status;
      const result = await connectionRequest.save();

      return res.status(200).json({
        message: "Connection request status updated",
        result
      });

    } catch (err) {
      res.status(400).json({
        error: err.message
      });
    }
  }
)
requestRouter.get(
  "/request",
  userAuth,
  async (req, res) => {
    try {
      const {user} = req;
      const toUserId = user._id;
      const data = await connectionRequestModel.find({
        toUserId: toUserId,
        status: "interested"
      }).populate("fromUserId", "firstName lastName photoUrl");
      if(data.length === 0) {
        return res.status(200).json({
          message: "No connection requests found"
        });
      }
      res.json({
        message: "Fetched connection requests",
        data
      });
    } catch (err) {
      res.status(400).json({
        error: err.message
      });
    }
  }
);

