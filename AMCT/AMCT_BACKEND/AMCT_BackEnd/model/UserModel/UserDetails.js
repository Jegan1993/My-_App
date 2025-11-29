const mongoose = require("mongoose")
const Schema = mongoose.Schema

const userDetailsSchema = new Schema({
  Name: {
    type: String
  },
  Mail: {
    type: String,
   
  },
  MobileNumber: {
    type: String,
   
  },
  Address: {
    type: String
  },
  Interested_Package: {
    type: String
  }
})

const userDetails = mongoose.model("UserInvestor", userDetailsSchema)

module.exports = userDetails