const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
    image: {
        data: Buffer
    }
});

const image = mongoose.model("image", imageSchema);

module.exports = image;