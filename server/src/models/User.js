import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // Prevents password from leaking in queries by default
    },
    role: {
      type: String,
      enum: ["INVESTIGATOR", "ADMIN", "AUDITOR"],
      required: true,
    },
    title: {
      type: String,
      default: "Clinical Staff",
    },
    siteId: {
      type: String,
      default: "US-MA-001",
    },
  },
  { timestamps: true }
);

// Hash password before saving to MongoDB
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password helper
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.models.User || mongoose.model("User", userSchema);