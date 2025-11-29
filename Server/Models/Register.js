const mongoose = require('mongoose')

const registerSchema = new mongoose.Schema({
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
    }

})
const register = mongoose.model("register", registerSchema)
module.exports = register