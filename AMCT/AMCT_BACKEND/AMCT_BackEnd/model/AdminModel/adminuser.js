const mongoose = require("mongoose")

const adminSchema = mongoose.Schema({

    AdminEmail: {
        type: String,
        unique: true
    },
    AdminPassword: {
        type: String
    },
    otp: {
        type: String
    },
    Address : {
        type:String
    },
    Amount : {
        type:Number
    },
    TotalFund : {
        type :Number,
        default:0
    }
})

module.exports = mongoose.model("adminUser", adminSchema)