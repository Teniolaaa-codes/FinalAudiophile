// Defines the user data structure in MongoDB using Mongoose.
// a "model" is like a blueprint for every user document that will be stored in the database

import mongoose, { Schema } from "mongoose";
import { IUser } from "../types/indexServer";
import bcrypt from "bcryptjs";

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, //No two users can have the same email
      trim: true, // Remove spaces from start and end incase of users mistake
      lowercase: true, //always store emails in lowercase in the database
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Invalid email format", // Regex email validation
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
    },

    isAdmin: {
      type: Boolean,
      required: true,
      default: false, // New users are Not admins by default
    },

    //   Optional profile avatar stored as a Cloudinary URL
    avatar: {
      type: String,
      default: "",
    },

    //  We stored this so we can DELETE the old avatar from cloudinary when the user uploads a new one (to save storage space)
    avatarPublicId: {
      type: String,
      default: "",
    },

    // Optional contact info for the faster checkout
    phone: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true,
  },
);

// ====MIDDLEWARE (Runs automatically before saving)====
// pre("save") runs BEFORE a user document is saved to the database
// We use this to hash passwords so plain text is NEVER STORED
userSchema.pre("save", async function () {
  // This refers to the user being saved
  // Only hash if the password was actually changed
  // This prevents re-hashing an already hashed password
  if (!this.isModified("password")) {
    return;
  }

  //Bcrypt creates a random "salt" (extra random data)
  const salt = await bcrypt.genSalt(10); // the salt refers to the level of hashing complexity. The "10" is the cost factor - higher = more secure but slower

  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);
});

// ====Methods (Custom function on user document)====
// Compare an entered plain-text password with the stored hash
// Returns true if they match, false if they don't
userSchema.methods.matchPassword = async function (
  enteredPassword: string,
): Promise<boolean> {
  // bcrypt.compare handles the comparison safely
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the user model
// mongoose.model("User", userSchema) creates a model named "User"
// MongoDB will store documents in a collection called "users" (auto-pluralized)

const User = mongoose.model<IUser>("User", userSchema);

export default User;
