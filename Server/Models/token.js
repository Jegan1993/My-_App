const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const tokenSchema = new Schema({

    token: {
        type: String,
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "register",
    },
});
module.exports = mongoose.model("token", tokenSchema);