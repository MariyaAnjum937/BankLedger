const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    balance: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "frozen"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

accountSchema.index({
  user : 1, status : 1
})

const accountModel = mongoose.model("Account", accountSchema);

module.exports = accountModel;