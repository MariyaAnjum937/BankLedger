const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index : true
    },

    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
      required: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "FROZEN"],
      default: "ACTIVE",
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

accountSchema.methods.getBalance = async function () {
    const ledgerModel = require("./ledger.model");

    const result = await ledgerModel.aggregate([
        {
            $match: {
                account: this._id
            }
        },
        {
            $group: {
                _id: null,
                balance: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "CREDIT"] },
                            "$amount",
                            { $multiply: ["$amount", -1] }
                        ]
                    }
                }
            }
        }
    ]);

    return result[0]?.balance || 0;
};
const accountModel = mongoose.model("Account", accountSchema);

module.exports = accountModel;