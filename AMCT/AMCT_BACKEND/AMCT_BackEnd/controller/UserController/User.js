const userData = require("../../model/AdminModel/CreateUser")
const CryptoJS = require("crypto-js")
const nodeMailer = require("nodemailer")
const jwt = require("jsonwebtoken");
const UserAllocation = require("../../model/AdminModel/Transacion")
const cron = require("node-cron");
const PackageSchema = require("../../model/AdminModel/PackageDetail");

const mongoose = require("mongoose");

const loginUser = async (req, res) => {
  try {
    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { Email, Password } = decryptedData

    let findEmailId = await userData.findOne({ Email: decryptedData.Email });
    if (!findEmailId) {
      return res.status(200).json({ status: false, message: "User Not Found" });
    }
    const decryptedPassword = CryptoJS.AES.decrypt(
      findEmailId.Password,
      process.env.CRYPTO_KEY
    ).toString(CryptoJS.enc.Utf8);

    if (!decryptedPassword || decryptedPassword !== Password) {
      return res.status(200).json({
        status: false,
        message: "Invalid Password . Please check your password.",
      });
    }
    const otp = Math.floor(100000 + Math.random() * 900000);
    findEmailId.otp = otp;

    if (!otp) {
      res.status(200).json({ status: false, message: "Invalid OTP" })
    }
    findEmailId.otpCreatedAt = new Date();
    await findEmailId.save();



    const transporter = nodeMailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL,
        pass: process.env.SMTP_APP_PASS
      }
    });

    let mailOptions = {
      from: process.env.SMTP_MAIL,
      to: Email,
      subject: 'Welcome to Our Platform!',
      html: `
   <div style="text-align: center; font-family: Arial, sans-serif;">
      <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
      <h2 style="color: #333;">Your OTP Code</h2>
      <p style="font-size: 24px; font-weight: bold; color: #007bff; margin: 10px 0;">${otp}</p>
      <p style="color: #666;">Please use this OTP to verify your login.</p>
    <p  style="color: #666;" >© 2025 AMCT. All rights reserved.</p>

    </div>
  `,
      attachments: [
        {
          filename: 'logo-d.png',
          path: __dirname + '/../../images/logo-d.png',
          cid: 'logo'
        }
      ]
    }
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return console.log(error);
      }

      // const response = {
      //   status: true,
      //   message: "Login successful. OTP sent to your email",
      //   id: findEmailId._id,
      //   otpExpiresAt: findEmailId.otpCreatedAt,
      // };
      const response = {
        status: true,
        message: "Login successful. OTP sent to your email",
        id: findEmailId._id,
        otpExpiresAt: findEmailId.otpExpiresAt,
      };
      const encryptedResponse = CryptoJS.AES.encrypt(
        JSON.stringify(response),
        process.env.CRYPTO_KEY
      ).toString();

      return res.status(200).json({ data: encryptedResponse });
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      error: error.message
    })
  }
}

const verifyOtp = async (req, res) => {

  try {

    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { Email, otp } = decryptedData
    const user = await userData.findOne({ Email });

    if (!user) {
      return res.status(204).json({ status: false, message: "user Not Fount." });
    }

    const otpCreatedAt = new Date(user.otpCreatedAt);


    const now = new Date();

    const milliseconds = now - otpCreatedAt;
    const minutesPassed = Math.floor(milliseconds / (1000 * 60));

    if (minutesPassed > 5) {
      return res.status(200).json({
        status: false,
        message: "OTP has expired. Please request a new one.",
      });
    }
    if (user.otp !== otp) {
      return res.status(200).json({
        status: false,
        message: "OTP is incorrect. Please try again.",
      });
    }

    user.otp = "";
    user.otpCreatedAt = null;
    await user.save();

    const tokenPayload = {
      id: user._id,
      Email: user.Email,
    };

    const loginJwt = jwt.sign(tokenPayload, process.env.JWT_SECRET_KEY, {
      expiresIn: "24h",
    });
    const response = {
      status: true,
      message: "OTP verified successfully.",
      token: loginJwt,
      userId: user._id,
    };

    const encryptedResponse = CryptoJS.AES.encrypt(
      JSON.stringify(response),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({ data: encryptedResponse });

  } catch (error) {
    console.error("OTP error:", error);
    return res.status(500).json({
      status: false,
      message: "Something went wrong. Please try again.",
      error: error.message,
    });
  }
};

const ResetOtp = async (req, res) => {

  try {
    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { AdminEmail } = decryptedData;


    const user = await userData.findOne({ Email: AdminEmail });

    if (!user) {
      return res.status(200).json({ status: false, message: "Invalid email." });
    }


    user.otp = ""

    await user.save();


    const response = {
      status: true,
      message: "OTP Reset successfully",
    };

    const encryptedResponse = CryptoJS.AES.encrypt(
      JSON.stringify(response),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({ data: encryptedResponse });


  } catch (error) {
    console.error("OTP error:", error);
    return res.status(500).json({
      status: false,
      message: "Something went wrong. Please try again.",
      error: error.message,
    });
  }
};

// const resendOtp = async (req, res) => {
//   try {
//     const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
//     const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
//     const { Email } = decryptedData;

//     if (!Email) {
//       return res.status(400).json({ status: false, message: "Email is required." });
//     }

//     const user = await userData.findOne({ Email });

//     if (!user) {
//       return res.status(404).json({ status: false, message: "User not found." });
//     }

//     const otp = Math.floor(100000 + Math.random() * 900000);
//     user.otp = otp;
//     user.otpCreatedAt = new Date();
//     user.otpExpiresAt = new Date(Date.now() + 2 * 60 * 1000);
//     await user.save();

//     const transporter = nodeMailer.createTransport({
//       host: process.env.SMTP_HOST,
//       port: process.env.SMTP_PORT,
//       secure: true,
//       auth: {
//         user: process.env.SMTP_MAIL,
//         pass: process.env.SMTP_APP_PASS
//       }
//     });

//     const mailOptions = {
//       from: process.env.SMTP_MAIL,
//       to: Email,
//       subject: "OTP Resend - Your Verification Code",
//       html: `
//         <div style="text-align: center; font-family: Arial, sans-serif;">
//           <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
//           <h2 style="color: #333;">Your OTP Code</h2>
//           <p style="font-size: 24px; font-weight: bold; color: #007bff; margin: 10px 0;">${otp}</p>
//           <p style="color: #666;">Please use this OTP to verify your login.</p>
//           <p style="color: #666;">© 2025 AMCT. All rights reserved.</p>
//         </div>
//       `,
//       attachments: [
//         {
//           filename: 'logo-d.png',
//           path: __dirname + '/../../images/logo-d.png',
//           cid: 'logo'
//         }
//       ]
//     };

//     transporter.sendMail(mailOptions, (error, info) => {
//       if (error) {
//         return res.status(500).json({ status: false, message: "Failed to send OTP email." });
//       }

//       const response = {
//         status: true,
//         message: "OTP resent successfully.",
//         otpExpiresAt: user.otpExpiresAt,
//       };

//       const encryptedResponse = CryptoJS.AES.encrypt(
//         JSON.stringify(response),
//         process.env.CRYPTO_KEY
//       ).toString();

//       return res.status(200).json({ data: encryptedResponse });
//     });

//   } catch (error) {
//     console.error("Resend OTP error:", error);
//     return res.status(500).json({
//       status: false,
//       message: "Server error",
//       error: error.message
//     });
//   }
// };



const resendOtp = async (req, res) => {
  try {
    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { Email } = decryptedData

    if (!Email) {
      return res.status(400).json({ status: false, message: "Email is required." });
    }

    const user = await userData.findOne({ Email });

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    user.otp = otp;
    user.otpCreatedAt = new Date();
    await user.save();

    const transporter = nodeMailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL,
        pass: process.env.SMTP_APP_PASS
      }
    });

    const mailOptions = {
      from: process.env.SMTP_MAIL,
      to: Email,
      subject: "OTP Resend - Your Verification Code",
      html: `
   <div style="text-align: center; font-family: Arial, sans-serif;">
      <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
      <h2 style="color: #333;">Your OTP Code</h2>
      <p style="font-size: 24px; font-weight: bold; color: #007bff; margin: 10px 0;">${otp}</p>
      <p style="colors>Please use this OTP to verify your login.</p>
          <p style="color: #666;">© 2025 AMCT. All rights reserved.</p>
    </div>
  `,
      attachments: [
        {
          filename: 'logo-d.png',
          path: __dirname + '/../../images/logo-d.png',
          cid: 'logo'
        }
      ]
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return res.status(500).json({ status: false, message: "Failed to send OTP email." });
      }

      const response = {
        status: true,
        message: "OTP resent successfully.",
      };

      const encryptedResponse = CryptoJS.AES.encrypt(
        JSON.stringify(response),
        process.env.CRYPTO_KEY
      ).toString();

      return res.status(200).json({ data: encryptedResponse });


    });

  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({ status: false, message: "Server error", error: error.message });
  }
};



const forgotPassword = async (req, res) => {
  try {

    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { Email } = decryptedData

    const user = await userData.findOne({ Email });
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found." });
    }

    const payload = {
      email: user.Email,
    };

    const JwtToken = jwt.sign(payload, process.env.JWT_SECRET_KEY, {
      expiresIn: "5m",
    });
    if (!JwtToken) {
      return res.status(200).json({
        status: false, message: "Your Reset Link is Expired"
      });
    }
    const transporter = nodeMailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL,
        pass: process.env.SMTP_APP_PASS,
      },
    });
    const resetLink = `${process.env.FRONTEND_URL.replace(/\/$/, "")}/reset-password/${JwtToken}`;
    const mailOptions = {
      from: process.env.SMTP_MAIL,
      to: Email,
      subject: "Reset your password ",
      html: `
    <div style="text-align: center; font-family: Arial, sans-serif; background-color:white; padding: 40px;">
      <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
      <h2 style="color: #666;">Your Reset Password Link will Expire in 5 Minutes</h2>
      <a href="${resetLink}" target="_blank" style="color: #007bff;">${resetLink}</a>
      <p style="color: #666;">Please use this link to Change your Password.</p>
    <p  style="color: #666;" >© 2025 AMCT. All rights reserved.</p>
    </div>
  `,
      attachments: [
        {
          filename: 'logo-d.png',
          path: __dirname + '/../../images/logo-d.png',
          cid: 'logo'
        }
      ]
    };
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Email send error:", error);
        return res.status(200).json({
          status: false,
          message: "Failed to send reset email",
        });
      }

      // return res.status(200).json({
      // status: true,
      // message: "Password reset email sent successfully",
      // });

      const response = {
        status: true,
        message: "Password reset email sent successfully",
      };

      const encryptedResponse = CryptoJS.AES.encrypt(
        JSON.stringify(response),
        process.env.CRYPTO_KEY
      ).toString();

      return res.status(200).json({ data: encryptedResponse });


    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};


const resetPassword = async (req, res) => {
  try {

    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const { NewPassword, ConfirmPassword } = decryptedData;
    const { token } = req.params;

    if (!NewPassword || !ConfirmPassword) {
      return res.status(200).json({ status: false, message: "All fields are required." });
    }

    if (NewPassword !== ConfirmPassword) {
      return res.status(200).json({ status: false, message: "Passwords do not match." });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (err) {
      return res.status(200).json({ status: false, message: "Expired Token Please Request Again." });
    }

    const encryptedPassword = CryptoJS.AES.encrypt(
      NewPassword,
      process.env.CRYPTO_KEY
    ).toString();

    const updatedUser = await userData.findOneAndUpdate(
      { Email: decoded.email },
      { Password: encryptedPassword },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(200).json({ status: false, message: "User not found." });
    }
   
    // res.status(200).json({
    // status: true,
    //   message: "Password reset successfully.",
    //     data: updatedUser,
    // });

    const response = {
      status: true,
      message: "Password reset successfully.",
      data: updatedUser,
    };

    const encryptedResponse = CryptoJS.AES.encrypt(
      JSON.stringify(response),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({ data: encryptedResponse });

  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ status: false, message: "Internal server error." });
  }
};


const getUserData = async (req, res) => {
  try {
    const getData = await userData.find().sort({ _id: -1 })


    const data = {
      status: true,
      message: "userdata Fetch Succesfully",
      getData
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {
    res.status(400).json({ status: false, message: "Error Fetch the UserData" })
  }
}



const getUserDataid = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || id === "null" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }
    const userDataId = await userData.findOne({ _id: id });

    if (userDataId?.Allocate && Array.isArray(userDataId.Allocate)) {
      userDataId.Allocate.reverse();
    }

    const data = {
      status: true,
      message: "fetch userDataId Successfully",
      userDataId
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {
    console.error(error);
    res.status(400).json({ status: false, message: "error getUserData" });
  }
};

const getUserPackageDataid = async (req, res) => {

  try {
    const { id } = req.params
    const userDataId = await PackageDetails.findOne({ _id: id }).sort({ _id: -1 })


    const data = {
      status: true,
      message: "fetch userDataId Successsfully ",
      userDataId
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {
    res.status(400).json({ status: false, message: " error getUserData" })
  }
}

const getAllPackage = async () => {
  try {
    const overAllPackage = await PackageDetails.find().sort({ _id: -1 })


    const data = {
      status: true,
      message: "Fetch OverAll Package successfully",
      overAllPackage
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })



  } catch {
    console.log(error)
    res.status(400).json({ status: true, message: "internel server error" })
  }
}




const getAllocationUserId = async (req, res) => {
  try {
    const { id } = req.params;

    const objectUserId = new mongoose.Types.ObjectId(id);

    const userAllocations = await UserAllocation.find({ userId: objectUserId }).sort({ _id: -1 });

    if (!userAllocations.length) {
      return res.status(404).json({ status: false, message: "No allocations found for this user" });
    }


    const data = {
      status: true,
      message: "Allocations fetched successfully",
      data: userAllocations
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {
    res.status(500).json({ status: false, message: "Internal server error" });
  }
};

const getUserWithPackageDetails = async (req, res) => {

  try {
    const { id } = req.params;
    const objectId = new mongoose.Types.ObjectId(id);

    const result = await userData.aggregate([
      { $match: { _id: objectId } },
      { $unwind: { path: "$Allocate", preserveNullAndEmptyArrays: true } },

      {
        $addFields: {
          "Allocate.PackageObjId": {
            $convert: {
              input: "$Allocate.PackageId",
              to: "objectId",
              onError: null,
              onNull: null
            }
          }
        }
      },
      {
        $lookup: {
          from: "packagedetails",
          localField: "Allocate.PackageObjId",
          foreignField: "_id",
          as: "PackageDetail"
        }
      },
      {
        $addFields: {
          "Allocate.PackageDetails": { $arrayElemAt: ["$PackageDetail", 0] }
        }
      },
      {
        $group: {
          _id: "$_id",
          UserName: { $first: "$UserName" },
          Email: { $first: "$Email" },
          MobileNumber: { $first: "$MobileNumber" },
          Address: { $first: "$Address" },
          WalletAddress: { $first: "$WalletAddress" },
          PrivateKey: { $first: "$PrivateKey" },
          balance: { $first: "$balance" },
          timestamp: { $first: "$timestamp" },
          Allocate: {
            $push: {
              Package: "$Allocate.Package",
              Amount: "$Allocate.Amount",
              date: "$Allocate.date",
              _id: "$Allocate._id",
              Profit: "$Allocate.Profit",
              DailyProfits: "$Allocate.DailyProfits",
              PackageDetails: "$Allocate.PackageDetails"
            }
          }
        }

      }
    ]);

    if (!result.length) {
      return res.status(404).json({ status: false, message: "User not found" });
    }
    res.status(200).json({
      status: true,
      message: "User and package allocations fetched successfully",
      data: result[0]
    });

  } catch (error) {
    res.status(500).json({ status: false, message: "Internal Server Error" });
  }
};


const getUserTotalProfit = async () => {
  try {
    const users = await userData.find();

    for (let i = 0; i < users.length; i++) {
      const usersAllocate = users[i].Allocate || [];
      let AllocateMotify = [];

      for (let j = 0; j < usersAllocate.length; j++) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(usersAllocate[j].StartTime);
        start.setHours(0, 0, 0, 0);

        const End = new Date(usersAllocate[j].EndTime);
        End.setHours(0, 0, 0, 0);          

        if (start <= today && today <= End) {

          let data = usersAllocate[j]

          const totalDays = Math.ceil((usersAllocate[j].EndTime - usersAllocate[j].StartTime) / (1000 * 60 * 60 * 24)) || 1;
          const dailyProfit = (usersAllocate[j].Amount * usersAllocate[j].ExpectedReturns) / 100 / totalDays;


          data.DailyProfits.push({
            date: today,
            profit: dailyProfit
          })

          data.Profit += dailyProfit

          AllocateMotify.push(data)

        } else {
          console.log(`${usersAllocate[j].PackageName}`, "Not valid");
          AllocateMotify.push(usersAllocate[j]);
        }
      }

      const UpdateData = await userData.findByIdAndUpdate(
        users[i]._id,
        { $set: { Allocate: AllocateMotify } },
        { new: true }
      );

      await UpdateData.save()
    }
  } catch (err) {
    console.error("Error in daily profit cron:", err.message);
  }
};



const PackageAll = async (req, res) => {
  try {
    const FindPackage = await PackageSchema.find().sort({ _id: -1 });

    if (!FindPackage || FindPackage.length === 0) {
      return res.status(400).json({
        message: "Package Not Found"
      });
    }

    const data = {
      package: FindPackage,
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })


  } catch (error) {
    return res.status(500).json({
      Errormessage: error.message
    });
  }
};

const getPackageID = async (req, res) => {
  try {
    const { id } = req.params
    const userDataId = await PackageSchema.findOne({ _id: id }).sort({ _id: -1 })

    const data = {
      status: true, message: "fetch userDataId Successsfully ", userDataId
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();


    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {
    res.status(400).json({ status: false, message: " error getUserData" })
  }
}

module.exports = {
  loginUser,
  verifyOtp,
  forgotPassword,
  resetPassword,
  getUserData,
  getUserDataid,
  resendOtp,
  getAllocationUserId,
  getUserWithPackageDetails,
  getUserTotalProfit,
  getUserPackageDataid,
  getAllPackage,
  PackageAll,
  getPackageID,
  ResetOtp,

}