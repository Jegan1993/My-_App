const mongoose = require("mongoose");

const convertUTCtoIST = () => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(now.getTime() + istOffset);
};


const CreateUserSchema = mongoose.Schema({
  UserName: {
    type: String
  },
  Email: {
    type: String
  },
  Password: {
    type: String
  },
  CountryCode: {
    type: String
  },
  MobileNumber: {
    type: String
  },
  Address: {
    type: String
  },
  Allocate: [
    {
      PackageId: String,
      PackageName: String,
      RiskScore: String,
      Description: [

        {
          text: String,
          link: String,
        }

      ],
      ExpectedReturns: String,
      Amount: String,
      Duration: Number,
      UpdateDate: Date,
      StartTime: {
        type: Date,
      },
      EndTime: {
        type: Date
      },
      Profit: {
        type:Number,
        default : 0
      },
      DailyProfits: [
        {
          date: {
            type: Date,

          },
          profit: Number
        }
      ],
      date: {
        type: Date,

      }
    }
  ],
  otp: {
    type: String
  },
  balance: {
    type: Number,
    default: 0
  },
  WalletAddress: {
    type: String
  },
  PrivateKey: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("UserList", CreateUserSchema);
