const mongoose = require("mongoose");
const Schema = mongoose.Schema
const cloudImageSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId

    },
    email: {
        type: String,
    },
    image: {
        type: String
    },
    public_id: {
        type: String,
    }
});
const image = mongoose.model("cloudImage", cloudImageSchema);
module.exports = image;