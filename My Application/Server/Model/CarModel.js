const mongoose = require("mongoose")
const Schema = mongoose.Schema

const CarSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId
    },
    userName: {
        type: String
    },
    ProductName: {
        type: String
    },
    Brand: {
        type: String
    },
    Image: {
        type: String,
   
    },
    Price: {
        type: Number
    },
    Date: {
        type: Date
    }
})
const Car = mongoose.model("car", CarSchema);
module.exports = Car
