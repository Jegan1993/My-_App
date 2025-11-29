const mongoose = require("mongoose");

const convertUTCtoIST = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    return new Date(now.getTime() + istOffset);
};


const PackageSchema = mongoose.Schema({


    PackageName: {
        type: String
    },
    RiskScore: {
        type: String
    },

    Description: [
        {
            text: { type: String },
            link: { type: String }
        }
    ],


    ExpectedReturns: {
        type: String
    },

    PackDuration: {
        type: String
    },

    Amount: {
        type: Number
    },

    UpdatedAt: {
        type: Date,
    },

    timestamp: { type: Date, default: Date.now },

})

module.exports = mongoose.model("packageDetail", PackageSchema)

//console.log("check")

