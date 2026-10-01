const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        fromAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true,
            index : true
        },

        toAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true,
            index :true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: ["pending", "completed", "failed", "reversed"],
            default: "pending"
        },

        idempotencyKey: {
            type: String,
            required: true,
            unique: true
        }
    },
    {
        timestamps: true
    }
);

const transactionModel = mongoose.model("Transaction", transactionSchema);

module.exports = transactionModel;