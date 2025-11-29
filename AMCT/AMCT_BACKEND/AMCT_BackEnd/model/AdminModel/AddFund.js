const mongoose = require("mongoose")

const convertUTCtoIST = () => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(now.getTime() + istOffset);
};

const AddFundSchema = mongoose.Schema({

Date : {
    type : Date,
    default: Date.now
},

Amount : {
    type : Number
}

})

module.exports = mongoose.model("Funds" , AddFundSchema )