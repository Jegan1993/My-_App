const mongoose = require("mongoose");

const convertUTCtoIST = () => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(now.getTime() + istOffset);
};

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserList', required: true },
  packageName: {
    type: String
  },
  amount: { type: Number, required: true },
  remarks: String,
  email: {
    type: String
  },
  timestamp: { type: Date, default: Date.now},
  allocatedBy: String 
});

module.exports = mongoose.model('Transaction', transactionSchema);

