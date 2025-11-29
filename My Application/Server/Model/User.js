const mongoose = require('mongoose')
const Schema = mongoose.Schema
const userSchema = new Schema({
    userName: {
        type: String,

    },
    email: {
        type: String,
        unique: true
    },
    password: {
        type: String,
    },
    otp: {
        type: String,
    },
    verifyotp: {        
        type: Boolean,
        default: false
    },
    token: {
        type: String,
    },
    image: {
        type: String,
        default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
        require: false
    },
    secret: {
        type: String,
        required: false,
        default: null,
    },
    authIsSet: {
        type: Boolean,
        default: false,
    },
})
const user = mongoose.model("User", userSchema)
module.exports = user