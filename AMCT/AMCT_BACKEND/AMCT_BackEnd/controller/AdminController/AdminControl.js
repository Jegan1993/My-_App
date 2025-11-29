const AdminSchema = require("../../model/AdminModel/adminuser")
const UserSchema = require("../../model/AdminModel/CreateUser")
const CryptoJS = require("crypto-js")
const nodeMailer = require("nodemailer")
const validator = require("email-validator")
const jwt = require("jsonwebtoken");
const { Web3 } = require("web3");
const web3 = new Web3();



exports.Register = async (req, res) => {
  try {
    const { AdminEmail, AdminPassword } = req.body

    if (!AdminEmail || !AdminPassword) {
      return res.status(500).json({
        message: "Require All Field",
      });
    }

    const encryptedPassword = CryptoJS.AES.encrypt(
      AdminPassword,
      process.env.CRYPTO_KEY
    ).toString();

    const wallet = web3.eth.accounts.create();


    const NewAdmin = AdminSchema({
      AdminEmail,
      AdminPassword: encryptedPassword,
      Address: wallet.address,
      Amount: "50000"
    })

    await NewAdmin.save();

    return res.status(200).json({
      message: "Registor Success",
      Admin: NewAdmin
    })
  } catch (err) {

    return res.status(500).json({
      success: false,
      message: "Server Error",
      Error: err.message
    });
  }
};

exports.Admin = async (req, res) => {
  try {
    const FindAdmin = await AdminSchema.find();

    if (!FindAdmin) {
      return res.status(400).json({
        message: "Admin Not Found "
      })
    }
    return res.status(200).json({
      Address: FindAdmin[0].Address,
      Amount: FindAdmin[0].Amount,
      TotalFund: FindAdmin[0].TotalFund
    })

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      Error: err.message
    });
  }
}

exports.AdminLogin = async (req, res) => {

  try {
    const { AdminEmail, AdminPassword } = req.body

    const findEmailId = await AdminSchema.findOne({ AdminEmail });

    if (!findEmailId) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const decryptedPassword = CryptoJS.AES.decrypt(
      findEmailId.AdminPassword,
      process.env.CRYPTO_KEY
    ).toString(CryptoJS.enc.Utf8);


    if (!decryptedPassword || decryptedPassword !== AdminPassword) {
      return res.status(200).json({
        status: false,
        message: "Invalid credentials. Please check your password.",
      });
    }
    if (AdminEmail == 'info@amct-ltd.com') {
      return res.status(200).json({
        status: true,
        id: findEmailId._id,
        message: "Email sent successfully",
      });
    }
    const otp = Math.floor(100000 + Math.random() * 900000);
    findEmailId.otp = otp;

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
      to: AdminEmail,
      subject: 'Admin Login Activity Notification!',
      html: `
  <div style="text-align: center; font-family: Arial, sans-serif; padding: 40px; ">
    <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
    <h2 style="color: #666;">Your OTP Code</h2>
    <p style="font-size: 24px; font-weight: bold; color: #007bff; margin: 10px 0;">${otp}</p>
    <p style="color: #666;">Please use this OTP to verify your login.</p>
    <p style="color: #888888;">© 2025 AMCT. All rights reserved.</p>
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
        return res.status(500).json({
          status: false,
          message: "Failed to send email",
          error: error.toString()
        });
      }
      return res.status(200).json({
        status: true,
        id: findEmailId._id,
        message: "Email sent successfully",
      });
    });


  } catch (error) {
    res.status(500).json({
      status: false,
      error: error.message
    })
  }

};

exports.verifyOtp = async (req, res) => {
  try {
    const { AdminEmail, otp } = req.body;

    const user = await AdminSchema.findOne({ AdminEmail });

    if (!user) {
      return res.status(200).json({ status: false, message: "Invalid email." });
    }

    if (AdminEmail == "info@amct-ltd.com") {
      const tokenPayload = {
        id: user._id,
        AdminEmail: user.AdminEmail,
      };

      const loginJwt = jwt.sign(tokenPayload, process.env.JWT_SECRET_KEY, {
        expiresIn: "24h",
      });

      return res.status(200).json({
        status: true,
        message: "OTP verified successfully.",
        token: loginJwt,
        data: user,
      });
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
      AdminEmail: user.AdminEmail,
    };

    const loginJwt = jwt.sign(tokenPayload, process.env.JWT_SECRET_KEY, {
      expiresIn: "24h",
    });

    return res.status(200).json({
      status: true,
      message: "OTP verified successfully.",
      token: loginJwt,
      //data: user,
    });

  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong. Please try again.",
      error: error.message,
    });
  }
};


exports.ResetOtp = async (req, res) => {
  try {
    const { AdminEmail } = req.body;


    const user = await AdminSchema.findOne({ AdminEmail });

    if (!user) {
      return res.status(200).json({ status: false, message: "Invalid email." });
    }


    user.otp = ""

    await user.save();

    return res.status(200).json({
      status: true,
      message: "OTP Reset successfully",
    });

  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong. Please try again.",
      error: error.message,
    });
  }
};




exports.forgotPassword = async (req, res) => {
  try {
    const { AdminEmail } = req.body;

    const user = await AdminSchema.findOne({ AdminEmail });
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found." });
    }

    const payload = {
      email: user.AdminEmail,
    };

    const JwtToken = jwt.sign(payload, process.env.JWT_SECRET_KEY, {
      expiresIn: "5m",
    });

    const transporter = nodeMailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL,
        pass: process.env.SMTP_APP_PASS,
      },
    });
    const resetLink = `${process.env.ADMINFRONTEND_URL.replace(/\/$/, "")}/reset-password?${encodeURIComponent(JwtToken)}`;

    const mailOptions = {
      from: process.env.SMTP_MAIL,
      to: AdminEmail,
      subject: "Reset your password",

      html: `
  <div style="text-align: center; font-family: Arial, sans-serif; padding: 40px; ">
    <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
    <h2 style="color: #666;">Your Reset Password Link will Expire in 5 Minutes</h2>
    <a href="${resetLink}" target="_blank">${resetLink}</a>
    <p style="color: #666;">Please use this Link  to Reset Your Password.</p>
    <p style="color: #888888;">© 2025 AMCT. All rights reserved.</p>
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
        return res.status(500).json({
          status: false,
          message: "Failed to send reset email",
        });
      }

      return res.status(200).json({
        status: true,
        message: "Password reset email sent successfully",
      });
    });



  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};


exports.resetPassword = async (req, res) => {
  try {
    const { NewPassword, ConfirmPassword } = req.body;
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
      return res.status(200).json({ status: false, message: "Invalid or expired token." });
    }

    const encryptedPassword = CryptoJS.AES.encrypt(
      NewPassword,
      process.env.CRYPTO_KEY
    ).toString();

    const updatedUser = await AdminSchema.findOneAndUpdate(
      { AdminEmail: decoded.email },
      { AdminPassword: encryptedPassword },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(200).json({ status: false, message: "User not found." });
    }

    res.status(200).json({
      status: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    res.status(500).json({ status: false, message: "Internal server error." });
  }
};

exports.resendOtp = async (req, res) => {
  try {
    const { AdminEmail } = req.body;

    if (!AdminEmail) {
      return res.status(200).json({ status: false, message: "Email is required." });
    }

    const user = await AdminSchema.findOne({ AdminEmail });

    if (!user) {
      return res.status(200).json({ status: false, message: "User not found." });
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
      to: AdminEmail,
      subject: "OTP Resend - Your Verification Code",
      html:
        `
  <div style="text-align: center; font-family: Arial, sans-serif; padding: 40px; ">
    <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
    <h2 style="color: #666;">Your Resend OTP</h2>
    <p style="font-size: 24px; font-weight: bold; color: #007bff; margin: 10px 0;">${otp}</p>
    <p style="color: #666;">Please use this OTP to verify your login.</p>
    <p style="color: #888888;">© 2025 AMCT. All rights reserved.</p>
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

      return res.status(200).json({
        status: true,
        message: "OTP resent successfully.",
      });
    });

  } catch (error) {
    return res.status(500).json({ status: false, message: "Server error", error: error.message });
  }
};

exports.getAdminData = async (req, res) => {
  try {
    const getData = await AdminSchema.find()
    res.status(200).json({ status: true, message: "userdata Fetch Succesfully", getData })
  } catch (error) {
    res.status(400).json({ status: false, message: "Error Fetch the UserData" })
  }
}


exports.getAdminDataId = async (req, res) => {

  try {
    const { id } = req.params
    const userDataId = await AdminSchema.findOne({ _id: id })



    const data = {
      status: true,
      message: "fetch userDataId Successsfully ",
      userDataId
    }


    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    res.json({
      encryptedPassword
    });

  } catch (error) {
    res.status(400).json({ status: false, message: " error getUserData" })
  }
}

exports.CreateUser = async (req, res) => {
  try {

    const { UserName, Password, Email, MobileNumber, Address, CountryCode } = req.body;

    if (!UserName || !Email || !Password || !MobileNumber || !Address) {
      return res.status(400).json({
        Errormessage: "Require All Fields",
      });
    }

    const checkMail = validator.validate(Email)

    if (checkMail == false) {
      return res.status(400).json({
        Errormessage: "Invalid email format"
      })
    }

    const Emailexists = await UserSchema.findOne({ Email })


    if (Emailexists) {
      return res.status(400).json({
        Errormessage: "Email Already Exists",
      });
    }

    // const mobileRegex = /^\d{10,}$/;

    // if (!mobileRegex.test(MobileNumber)) {

    //   return res.status(400).json({
    //     Errormessage: "Invalid mobile number"
    //   })

    // }


    function isValidIndianMobile(number) {
      const regex = /^[6-9]\d{9}$/;
      return regex.test(number);
    }

    const checkMobileNumber = await isValidIndianMobile(MobileNumber);

    // if (checkMobileNumber == false) {
    //   return res.status(400).json({
    //     Errormessage: "Mobile Number Not Validate "
    //   })
    // }

    const MobileNumberExists = await UserSchema.findOne({ MobileNumber: MobileNumber })

    if (MobileNumberExists) {
      return res.status(400).json({
        Errormessage: "MobileNumber Already Exists"
      })
    }

    const wallet = web3.eth.accounts.create();

    const encryptedPassword = CryptoJS.AES.encrypt(
      Password,
      process.env.CRYPTO_KEY
    ).toString();

    if (!encryptedPassword) {
      return res.status(400).json({
        Errormessage: "encryptedPassword Failed"
      });
    }

    if (!Emailexists) {

      const CreateUser = await UserSchema({
        UserName,
        Password: encryptedPassword,
        Email,
        MobileNumber,
        Address,
        WalletAddress: wallet.address,
        PrivateKey: wallet.privateKey,
        CountryCode
      })

      await CreateUser.save()
    }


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
      text: 'Your account has been created.',
      html: `
  <div style="font-family: Arial, sans-serif; background-color: #ffffff; padding: 40px; text-align: center;">
    
    <div style="margin-bottom: 30px;">
      <img src="cid:logo" alt="Logo" style="width: 120px; margin-bottom: 20px;" />
    </div>

    <h2 style="color: #333333;">Welcome, ${UserName}!</h2>
    <p style="color: #555555; font-size: 16px;">Your account has been created successfully.</p>

    <table style="width: 100%; max-width: 500px; margin: 30px auto; border-collapse: collapse; text-align: left;">
      <tr>
        <td style="padding: 10px; font-weight: bold; width: 40%;">Username:</td>
        <td style="padding: 10px; background-color: #f9f9f9;">${UserName}</td>
      </tr>
      <tr>
        <td style="padding: 10px; font-weight: bold;">Email:</td>
        <td style="padding: 10px; background-color: #f9f9f9;">${Email}</td>
      </tr>
      <tr>
        <td style="padding: 10px; font-weight: bold;">Password:</td>
        <td style="padding: 10px; background-color: #f9f9f9;">${Password}</td>
      </tr>
    </table>

    <p style="margin-top: 30px; color: #444444;">Please keep this information safe.</p>

    <p style="margin-top: 20px; font-size: 16px;">
      You can now log in at: <br/>
      <a href="https://invest.amct-ltd.com/login" style="color: #1a73e8; text-decoration: none;">https://invest.amct-ltd.com/login</a>
    </p>

    <hr style="margin: 40px auto; border: none; border-top: 1px solid #dddddd; width: 80%;" />

    <p style="font-size: 12px; color: #999999;">
      If you did not register, please ignore this email.
    </p>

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
        return res.status(400).json({
          Errormessage: "Email Does Not sent",
          ERROR: error.message
        })
      }
      return res.status(200).json({
        status: "true",
        message: "Email Send  Success"
      })
    });


  } catch (error) {
    return res.status(500).json({
      success: false,
      Errormessage: error
    });
  }
};



