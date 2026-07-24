import mongoose from "mongoose";
import validator from "validator";
import jsonwebtoken from "jsonwebtoken";
import bcrypt from "bcrypt";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firstName: {
      type: String,
      maxLength: 10,
      trim: true,
      required: true,
    },
    lastName: {
      type: String,
      maxLength: 10,
      required: true,
      trim: true,
    },
    emailId: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid email");
        }
      },
      required: true,
    },
    password: {
      type: String,
      trim: true,
      minLength: 4,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error("Weak password");
        }
      },
      required: true,
    },

    about: String,
    skills: [String],
    age: {
      type: Number,
      required: true,
      min: 18,
    },
    photoUrl: {
      type: String,
      validate(value) {
        if (!validator.isURL(value)) {
          throw new Error("Invalid photo  URL");
        }
      },
      default: function () {
        if (this.gender === "male")
          return "https://img.magnific.com/free-vector/isolated-young-handsome-man-different-poses-white-background-illustration_632498-859.jpg?semt=ais_hybrid&w=740&q=80";
        else if (this.gender === "female")
          return "https://i.pinimg.com/736x/dc/5e/e3/dc5ee37c397800f27eca1b1529169a3c.jpg";
        else
          return "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQj-kCPcFt2vz6lPwLImwyChI_07tit9tBiAWa1MLqgq6lCoB4VjvWU86GM&s=10";
      },
    },
    gender: {
      type: String,
      required: true,
      validate: {
        validator: function (value) {
          const allowedGenders = ["male", "female", "others"];
          return allowedGenders.includes(value.toLowerCase());
        },
        message: (props) =>
          `${props.value} is not a valid gender. Please use male, female, others`,
      },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.getJWT = async function () {
  const user = this;
  const token = await jsonwebtoken.sign({ _id: user._id }, process.env.TOKEN_SECRET, {
    expiresIn: "1d",
  });
  return token;
};

userSchema.methods.verifyPassword = async function (userEnteredPassword) {
  const user = this;
  const hashedPassword = user.password;
  const match = await bcrypt.compare(userEnteredPassword, hashedPassword);
  return match;
}
const userModel = mongoose.model("User", userSchema);

export default userModel;
