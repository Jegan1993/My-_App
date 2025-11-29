const mongoose = require("mongoose");
const Schema = mongoose.Schema
const imageSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId
    },
    userName: {
        type: String
    },
    image: {
        type: String

    }
});
const image = mongoose.model("image", imageSchema);

module.exports = image;