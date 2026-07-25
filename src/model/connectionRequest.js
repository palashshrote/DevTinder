import mongoose, { Schema } from "mongoose";

const connectionRequestSchema = new Schema(
    {
        fromUserId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        toUserId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        status: {
            type: String,
            required: true,
            enum: {
                values: ["ignored", "interested", "accepted", "rejected"],
                message: `{VALUE} is not a valid status`
            },
        },

    },
    {
        timestamps: true,
    }
);

const connectionRequestModel = mongoose.model("ConnectionRequest", connectionRequestSchema);

export default connectionRequestModel;