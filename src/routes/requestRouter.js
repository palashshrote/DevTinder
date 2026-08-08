import express from "express";
import { userAuth } from "../middleware/auth.js";
import connectionRequestModel from "../model/connectionRequest.js";
export const requestRouter = express.Router();

requestRouter.post(
  "/request/send/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      const { user } = req;
      const fromUserId = user._id;
      const toUserId = req.params.toUserId;
      const status = req.params.status;

      //invalid status
      const allowedStatus = ["ignored", "interested"];
      if(!allowedStatus.includes(status)) {
        throw new Error("Invalid status");
      }
      //prevent sending request to yourself
      if (fromUserId.toString() === toUserId) {
        throw new Error("You can't send request to yourself");
      }
      //existing connection request
      const existingConnection = await connectionRequestModel.findOne({
        $or: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      });

      if (existingConnection) {
        if (existingConnection.status === "accepted") {
          throw new Error("Cannot send request, You are already connected");
        } else {
          throw new Error("Request already sent");
        }
      }

      const connectionRequest = new connectionRequestModel({
        fromUserId,
        toUserId,
        status,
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
  },
);
requestRouter.post(
  "/request/review/:status/:fromUserId",
  userAuth,
  async (req, res) => {
    try {
      const { user } = req;
      const currentUserId = user._id;
      const { status, fromUserId } = req.params;

      const allowedStatus = ["accepted", "rejected"];
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid status",
        });
      }

      const connectionRequest = await connectionRequestModel.findOne({
        fromUserId: fromUserId,
        toUserId: currentUserId,
        status: "interested",
      });

      if (!connectionRequest) {
        return res.status(400).json({
          message: "No connection request found",
        });
      }
      connectionRequest.status = status;
      const result = await connectionRequest.save();

      return res.status(200).json({
        message: "Connection request status updated",
        result,
      });
    } catch (err) {
      res.status(400).json({
        error: err.message,
      });
    }
  },
);
//pending connection request
requestRouter.get("/request/pending", userAuth, async (req, res) => {
  try {
    const { user } = req;
    const toUserId = user._id;
    const data = await connectionRequestModel
      .find({
        toUserId: toUserId,
        status: "interested",
      })
      .populate("fromUserId", "firstName lastName photoUrl");
    if (data.length === 0) {
      return res.status(200).json({
        message: "No connection requests found",
      });
    }
    res.json({
      message: "Fetched connection requests",
      data,
    });
  } catch (err) {
    res.status(400).json({
      error: err.message,
    });
  }
});
//get a list of connections
requestRouter.get("/connections", userAuth, async (req, res) => {
  try {
    const { user } = req;
    const toUserId = user._id;
    //those who sent me
    const IncomingData = await connectionRequestModel
      .find({
        toUserId: toUserId,
        status: "accepted",
      })
      .populate("fromUserId", "firstName lastName photoUrl");
    //those whom I sent
    const outgoingData = await connectionRequestModel
      .find({
        fromUserId: toUserId,
        status: "accepted",
      })
      .populate("toUserId", "firstName lastName photoUrl");
    if (IncomingData.length === 0 && outgoingData.length === 0) {
      return res.status(200).json({
        message: "No connections found",
      });
    }
    const result = { ...IncomingData, ...outgoingData };
    res.json({
      message: "Fetched connections",
      result,
    });
  } catch (err) {
    res.status(400).json({
      error: err.message,
    });
  }
});
