// $group query handle 
exports.getData = async (req, res) => {
  const result = await Car.aggregate([
    {
      $group: {
        _id: "$ProductName",

        totalPrice: { $Price },
        minPrice: { $min: "$Price" },
        maxPrice: { $max: "$Price" },
        avgPrice: { $avg: "$Price" },
        allPrices: { $push: "$Price" }
      }
    }
  ]);
  return res.status(200).json({ message: "fetch all data successfully", result })
}





import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import REACT_APP_API_URL from "../Confic/Confic";
import { POSTAPI } from "../ApiRequiest/Api";
function Login() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    email: "",
    password: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handlePasswordToggle = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleClick = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let datas = {
        email: data.email,
        password: data.password,
      };
      let url = `${REACT_APP_API_URL}/login`;
      console.log("url", url);
      const response = await POSTAPI(url, datas);
      console.log("response", response);

      if (response.data.status === true) {
        setTimeout(() => {
          navigate("/verifyOtp");
        }, 1000);
        toast.success(response.data.message);
      } else {
        toast.warning(response.data.message);
      }
      const token = response.data.token; 
      localStorage.setItem("token", token);
      console.log("token", token);
    } catch (error) {
      if (error.response) {
        toast.error(error.response.message || "Something went wrong!");
      } else if (error.request) {
        toast.error("Network error, please try again!");
      } else {
        toast.error("Invalid User! Please try again.");
      }
      console.error("Error:", error);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div
        className="card shadow-lg"
        style={{ width: "100%", maxWidth: "400px" }}
      >
        <div className="card-body">
          <h3 className="text-center mb-4">Login User</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Enter your Email"
                value={data.email}
                onChange={handleClick}
              />
            </div>
            <div className="mb-3" style={{ position: "relative" }}>
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type={passwordVisible ? "text" : "password"}
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={data.password}
                onChange={handleClick}
              />
              <span
                className="password-eye-icon"
                onClick={handlePasswordToggle}
              >
                {passwordVisible ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            <div className="d-flex justify-content-between">
              <Link
                to="/forgotPassword"
                className="text-decoration-none text-primary"
              >
                Forgot Password?
              </Link>
            </div>
            <button type="submit" className="btn btn-primary w-100 mt-3">
              Login
            </button>
            <br />
            <Link to="/register">
              <button className="btn btn-primary w-100 mt-3">
                New User Signup Here
              </button>
            </Link>
          </form>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}

export default Login;


//user controloler

const express = require("express")
const User = require("../Model/User")
const CryptoJS = require("crypto-js");
const getToken = require("../AuthInfo/generateToken")
const sendEmail = require("../MailInfo/OtpMail")
const randomstring = require('randomstring');
const jwt = require("jsonwebtoken")
const generateOTP = () => {
  return randomstring.generate({
    length: 6,
    charset: 'numeric'
  });
}
exports.Register = async (req, res) => {
  try {
    const { userName, email, password, image } = req.body;
    console.log(req.body, "req.body");
    const existingUser = await User.findOne({ email: email });
    // console.log("existingUser", existingUser)
    const imagePath = req.file ? req.file.path : image;
    if (!userName) {
      return res.status(200).json({ status: false, message: "UserName is required" });
    }
    if (!email) {
      return res.status(200).json({ status: false, message: "Email is required" });
    }
    if (!password) {
      return res.status(200).json({ status: false, message: "Password is required" });
    }
    if (existingUser) {
      return res.status(400).json({ status: false, message: "User already exists" });
    }
    const hashedPassword = CryptoJS.AES.encrypt(password, process.env.SECRET_KEY).toString();
    const user = new User({
      userName,
      email,
      password: hashedPassword,
      image: imagePath
    });
    const data = await user.save();
    // console.log("result", data)
    return res.status(200).json({ status: true, message: "User Registered successfully", data });
  } catch (error) {
    return res.status(500).json({ status: false, message: "Registration failed", error: error.message });
  }
};
exports.updateImage = async (req, res) => {
  const id = res.locals.id;
  try {
    if (!req.file) {
      return res.status(200).json({ status: false, message: "No file uploaded" });
    }
    const imagePath = req.file.path;
    const update = await User.findByIdAndUpdate(id, { $set: { image: imagePath } });
    if (!update) {
      return res.status(200).json({ status: false, message: "User not found" });
    }
    // console.log('Updated user:', update);
    return res.status(200).json({ status: true, message: "Image updated successfully", user: update });
  } catch (error) {
    console.error('Error updating image:', error);
    return res.status(500).json({ status: false, message: "Error updating image", error: error.message });
  }
};
exports.getProfileImage = async (req, res) => {
  try {
    const id = res.locals.id;
    console.log('id', id)
    const user = await User.findById(id, { image: 1, userName: 1 });
    if (!user || !user.image) {
      return res.status(404).json({ message: "User image not found" });
    }
    res.status(200).json({ image: user.image, userName: user.userName });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user image", error: error.message });
  }
};
exports.Login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const otp = generateOTP();
    const user = await User.findOne({ email: email });
    if (!email) {
      return res.status(200).json({ status: false, message: "Email is required" });
    }
    if (!password) {
      return res.status(200).json({ status: false, message: "Password is required" });
    }
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }
    const decrypt = CryptoJS.AES.decrypt(user.password, process.env.SECRET_KEY).toString(CryptoJS.enc.Utf8);
    if (password === decrypt) {
      const token = getToken(user);
      if (!token) {
        return res.status(200).json({ message: "Missing Token" });
      }
      await User.findOneAndUpdate({ email: email }, { $set: { otp: otp } });
      return res.status(200).json({
        status: true,
        message: "OTP send successfully",
        token,
        otp: 'OTP sent successfully'
      });
    } else {
      return res.status(200).json({ status: false, message: "Incorrect Password" });
    }
  } catch (error) {
    console.error("Error in login process:", error);
    return res.status(400).json({ error: error.message });
  }
};
exports.verifyOTP = async (req, res) => {
  try {
    const { token } = req.params;
    const { otp } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, error: 'Token is required' });
    }
    const verifyToken = jwt.verify(token, process.env.SECRET_KEY);
    console.log("verifyToken", verifyToken);
    if (!verifyToken) {
      return res.status(400).json({ success: false, error: 'Invalid token' });
    }
    const user = await User.findOne({ _id: verifyToken.id });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    if (user.otp === otp) {
      const updatedUser = await User.findOneAndUpdate(
        { _id: verifyToken.id },
        { $set: { verifyotp: true, otp: "" } },
        { new: true }
      );
      return res.status(200).json({ success: true, message: 'OTP verification successful', user: updatedUser });
    } else {
      return res.status(400).json({ success: false, error: 'Invalid OTP' });
    }
  } catch (error) {
    // console.error('Error verifying OTP:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
exports.changepassword = async (req, res) => {
  const password = req.body
  try {
    const { newpassword, confrimpassword } = req.body
    const { token } = req.params

    if (newpassword === "" && confrimpassword === "") {
      return res.status(200).json({ status: false, message: "Invalid Data Fields" })
    }
    if (!token) {
      return res.status(200).json({ status: false, message: "Token is Required" })
    }
    const verifyToken = jwt.verify(token, process.env.SECRET_KEY)
    if (!verifyToken) {
      return res.status(200).json({ status: false, message: "Invalid Token" })
    }
    if (verifyToken.iat > verifyToken.exp) {
      return res.status(200).json({ status: false, message: "Token is expired" })
    }
    console.log(newpassword, confrimpassword)
    if (newpassword !== confrimpassword) {
      return res.status(200).json({ status: false, message: "Password is Mismatch" })
    }
    const decryptedPassword = CryptoJS.AES.encrypt(newpassword, process.env.SECRET_KEY).toString();
    // console.log(decryptedPassword, "decryptedPassword");
    const updatenewPassword = await User.findOneAndUpdate({ _id: verifyToken.id }, { $set: { password: decryptedPassword } })
    // console.log(updatenewPassword)
    return res.send({ status: true, data: updatenewPassword, message: "password change successfully" })
  } catch (error) {
    return res.status(400).json({ status: false, message: "Internerl Server Error" })

  }
};



//2fa


const Token = require("../Model/TwoFactorAuthendicationToken");
const speakeasy = require("speakeasy");
const User = require("../Model/User");

exports.generateSecret = async (req, res, next) => {
  try {
    const secretToken = speakeasy.generateSecret({ length: 20 });
    const getToken = res.locals.id;
    const getUser = await User.findById(getToken._id);
    console.log('getUser', getUser)
    const token = await Token.create({
      secret: secretToken.base32,
      userId: getUser._id,
    });
    return res.status(201).json({
      status: "success",
      message: "Secret token generated successfully",
      token: secretToken.base32,
      tokenId: token.id,
    });
  } catch (error) {
    return res.status(400).json({
      status: "error",
      message: error.message
    });
  }
};
exports.TwoFactorVerifyToken = async (req, res, next) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) {
      return res.status(404).json({
        status: "error",
        message: "Token not found"
      });
    }
    const enteredToken = req.body.token;

    console.log('Entered Token:', enteredToken);
    console.log('Stored Secret:', token.secret);
    const generatedToken = speakeasy.totp({
      secret: token.secret,
      encoding: "base32"
    });
    const verified = speakeasy.totp.verify({
      secret: token.secret,
      encoding: "base32",
      token: enteredToken,
      window: 3
    });
    console.log('Verification Result:', verified);

    if (!verified) {
      return res.status(403).json({
        message: "Verification failed. Please check your token."
      });
    }
    token.authIsSet = true;
    await token.save();

    return res.status(200).json({
      status: true,
      message: "Verification successful",
      verified: verified,
    });

  } catch (error) {
    console.error('Error verifying token:', error);
    return res.status(500).json({
      status: "error",
      message: "Server error during verification"
    });
  }
};



const Token = require("../Model/TwoFactorAuthendicationToken");
const speakeasy = require("speakeasy");
const User = require("../Model/User");


exports.generateSecret = async (req, res, next) => {
  const secretToken = speakeasy.generateSecret();

  try {
    const getToken = res.locals.id;
    console.log('getToken', getToken)
    const getUser = await User.findById(getToken._id);
    console.log('getUser', getUser)
    const token = await Token.create({ secret: secretToken.base32 });

    return res.status(201).json({
      status: "success",
      message: "secret token generated",
      token: secretToken.base32,
      tokenId: token.id,
    });
  } catch (error) {
    return res.status(400).json({
      status: "error",
      message: error.message
    });
  }
};
exports.TwoFactorVerifyToken = async (req, res, next) => {
  const token = await Token.findById(req.params.id);
  const enteredToken = req.body.token;
  console.log('enteredToken', enteredToken)
  console.log('token------', token)
  // const verified = speakeasy.totp.verify({
  //     secret: token.secret,
  //     encoding: "base32",
  //     token: enteredToken,
  //     window: 1 
  // });
  const verified = speakeasy.totp.verify({
    secret: token.secret,
    encoding: "base32",
    token: enteredToken,
    window: 2 // Increase window size if necessary
  });


  console.log('verified', verified)
  if (!verified) {
    return res.status(403).json({
      message: "verification failed",
    });
  }

  token.authIsSet = true
  return res.status(200).json({
    status: true,
    message: "verification successful",
    verified: verified,
  });
};




const Token = require("../Model//TwoFactorAuthendicationToken");
const speakeasy = require("speakeasy");
const User = require("../Model/User");
const qrcode = require("qrcode");
const mongoose = require('mongoose');

// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById(getToken._id);
//         console.log('getUser', getUser)

//         const secretToken = speakeasy.generateSecret({ length: 20 });
//         console.log('Generated Secret:', secretToken.base32);

//         const token = await Token.create({
//             secret: secretToken.base32,
//             userId: getUser._id,
//         });

//         if(!secretToken){

//         }else{

//         }

//         const otpauthUrl = speakeasy.otpauthURL({
//             secret: secretToken.base32,
//             label: `User Id:${getUser.email}`,
//             issuer: 'Car Product',
//             algorithm: 'sha1',
//             counter: 1
//         });
//         qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//             if (err) {
//                 return res.status(500).json({
//                     status: "error",
//                     message: "Error generating QR code",
//                 });
//             }
//             return res.status(201).json({
//                 status: "success",
//                 message: "Secret token generated successfully",
//                 token: secretToken.base32,
//                 tokenId: token.id,
//                 qrCode: qrCodeImageUrl,
//                 otpauthUrl
//             });
//         });

//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//         });
//     }
// }

// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         const userId = res.locals.id; // Use the userId stored in res.locals.id
//         const { token } = req.body;   // Only expect the OTP (token) in the body

//         // Check if token is provided in the request body
//         if (!token) {
//             return res.status(400).json({
//                 status: "error",
//                 message: "OTP token is required",
//             });
//         }

//         console.log('Received userId:', userId);
//         console.log('Received OTP:', token);

//         // Find the token associated with the user (userId)
//         const foundToken = await Token.findOne({ userId: userId });

//         if (!foundToken) {
//             console.log('Token not found for the user');
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found for the user",
//             });
//         }

//         console.log('Token found for user:', foundToken);

//         // Verify the OTP using the speakeasy library
//         const verified = speakeasy.totp.verify({
//             secret: foundToken.secret,    // The secret stored in the database
//             encoding: "base32",           // The encoding format for the secret
//             token: token,                 // The OTP entered by the user
//             window: 3                     // Allow a window of 3 attempts
//         });

//         console.log('Verification Result:', verified);

//         if (!verified) {
//             console.log('OTP verification failed');
//             return res.status(403).json({
//                 status: "error",
//                 message: "Verification failed. Please check your token.",
//             });
//         }

//         // Mark the token as verified
//         foundToken.authIsSet = true;
//         await foundToken.save();

//         return res.status(200).json({
//             status: "success",
//             message: "Verification successful",
//             verified: verified,
//         });
//     } catch (error) {
//         console.error('Error during verification:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification",
//         });
//     }
// };






// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         // Access the token ID from the URL parameters
//         const tokenId = res.locals.id;
//         console.log('tokenId', tokenId)
//         // Find the token by its ID in the database
//         const token = await Token.findById(tokenId);
//         console.log('token', token)
//         if (!token) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found",
//             });
//         }

//         // Access the OTP (One-Time Password) from the request body
//         const enteredToken = req.body.token;

//         // Log the token and OTP for debugging
//         console.log('Entered Token:', enteredToken);
//         console.log('Stored Secret:', token.secret);

//         // Use speakeasy to verify the OTP
//         const verified = speakeasy.totp.verify({
//             secret: token.secret,    // The secret stored in the database
//             encoding: "base32",      // The encoding format for the secret
//             token: enteredToken,     // The OTP entered by the user
//             window: 3                // Allow a window of 3 attempts
//         });

//         console.log('Verification Result:', verified);

//         // If the OTP is not verified, send a failure response
//         if (!verified) {
//             return res.status(403).json({
//                 message: "Verification failed. Please check your token.",
//             });
//         }
//         // Mark the token as verified
//         token.authIsSet = true;
//         await token.save();
//         return res.status(200).json({
//             status: true,
//             message: "Verification successful",
//             verified: verified,
//         });
//     } catch (error) {
//         console.error('Error verifying token:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification",
//         });
//     }
// };



// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     const jwtToken = req.params.token
//     try {
//         const token = await Token.findById(req.params.id);
//         if (!token) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found"
//             });
//         }

//         const enteredToken = req.body.token;
//         console.log('Entered Token:', enteredToken);
//         console.log('Stored Secret:', token.secret);

//         const verified = speakeasy.totp.verify({
//             secret: token.secret,
//             encoding: "base32",
//             token: enteredToken,
//             window: 3
//         });

//         console.log('Verification Result:', verified);
//         if (!verified) {
//             return res.status(403).json({
//                 message: "Verification failed. Please check your token."
//             });
//         }

//         token.authIsSet = true;
//         await token.save();

//         return res.status(200).json({
//             status: true,
//             message: "Verification successful",
//             verified: verified,
//         });
//     } catch (error) {
//         console.error('Error verifying token:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification"
//         });
//     }
// };


// verify qr code.........................................................

// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         const token = await Token.findById(req.params.id);
//         console.log('token--------', token)
//         if (!token) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found",
//             });
//         }
//         const enteredToken = req.body.token;
//         console.log('enteredToken', enteredToken)
//         const verified = speakeasy.totp.verify({
//             secret: token.secret,
//             encoding: "base32",
//             token: enteredToken,
//             window: 1,
//         });
//         console.log('verified', verified)
//         if (!verified) {
//             return res.status(403).json({
//                 message: "Verification failed. Please check your token.",
//             });
//         }
//         token.authIsSet = true;
//         await token.save();

//         console.log("Secret from database:", token.secret);
//         console.log("Entered Token:", enteredToken);

//         console.log('token', token)
//         return res.status(200).json({
//             status: true,
//             message: "Verification successful",
//             verified: verified,
//         });
//     } catch (error) {
//         console.error('Error verifying token:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification",
//         });
//     }
// };

// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         const token = await Token.findById(req.params.id);
//         if (!token) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found"
//             });
//         }
//         const enteredToken = req.body.token;
//         console.log('Entered Token:', enteredToken);
//         console.log('Stored Secret:', token.secret);
//         const generatedToken = speakeasy.totp({
//             secret: token.secret,
//             encoding: "base32"
//         });
//         const verified = speakeasy.totp.verify({
//             secret: token.secret,
//             encoding: "base32",
//             token: enteredToken,
//             window: 3
//         });
//         console.log('Verification Result:', verified);
//         if (!verified) {
//             return res.status(403).json({
//                 message: "Verification failed. Please check your token."
//             });
//         }
//         token.authIsSet = true;
//         await token.save();
//         return res.status(200).json({
//             status: true,
//             message: "Verification successful",
//             verified: verified,
//         });

//     }  catch (error) {
//         console.error('Error verifying token:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification"
//         });
//     }
// };


// Adjust the path to your Token model

// Verify OTP function


exports.generateSecret = async (req, res, next) => {
  try {
    const getToken = res.locals.id;
    const getUser = await User.findById(getToken._id);
    console.log('getUser', getUser);


    const { state } = req.body;

    if (state === 'disabled') {

      const secretToken = speakeasy.generateSecret({ length: 20 });
      console.log('Generated Secret:', secretToken.base32);

      if (!secretToken || !secretToken.base32) {

        return res.status(500).json({
          status: "error",
          message: "Failed to generate secret token",
        });
      }

      // Save the new token to the database
      const token = await Token.create({
        secret: secretToken.base32,
        userId: getUser._id,
      });

      const otpauthUrl = speakeasy.otpauthURL({
        secret: secretToken.base32,
        label: `User Id:${getUser.email}`,
        issuer: 'Car Product',
        algorithm: 'sha1',
        counter: 1,
      });

      qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
        if (err) {
          return res.status(500).json({
            status: "error",
            message: "Error generating QR code",
          });
        }

        return res.status(201).json({
          status: "success",
          message: "Secret token generated successfully",
          token: secretToken.base32,
          tokenId: token.id,
          qrCode: qrCodeImageUrl,
          otpauthUrl,
        });
      });
    } else if (state === 'enabled') {

      const existingToken = await Token.findOne({ userId: getUser._id });

      if (!existingToken) {
        return res.status(404).json({
          status: "error",
          message: "No secret token found for the user",
        });
      }


      const secretToken = speakeasy.generateSecret({ length: 20 });
      console.log('Updated Secret:', secretToken.base32);

      existingToken.secret = secretToken.base32;
      await existingToken.save();

      const otpauthUrl = speakeasy.otpauthURL({
        secret: secretToken.base32,
        label: `User Id:${getUser.email}`,
        issuer: 'Car Product',
        algorithm: 'sha1',
        counter: 1,
      });

      qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
        if (err) {
          return res.status(500).json({
            status: "error",
            message: "Error generating QR code",
          });
        }

        return res.status(200).json({
          status: "success",
          message: "Secret token updated successfully",
          token: secretToken.base32,
          tokenId: existingToken.id,
          qrCode: qrCodeImageUrl,
          otpauthUrl,
        });
      });
    } else {
      return res.status(400).json({
        status: "error",
        message: "Invalid state, must be 'enabled' or 'disabled'",
      });
    }
  } catch (error) {
    console.error("Error generating secret:", error);
    return res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};


exports.TwoFactorVerifyToken = async (req, res, next) => {
  try {
    const userId = res.locals.id;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        status: "error",
        message: "OTP token is required",
      });
    }

    console.log('Received userId:', userId);
    console.log('Received OTP:', token);

    const userIdObj = new mongoose.Types.ObjectId(userId);
    console.log('Converted userId to ObjectId:', userIdObj);

    const foundToken = await Token.findOne({ userId: userIdObj });

    if (!foundToken) {
      console.log('Token not found for the user');
      return res.status(404).json({
        status: "error",
        message: "Token not found for the user",
      });
    }
    console.log('Stored Secret from DB:', foundToken.secret);

    // Generate OTP from the stored secret
    const generatedOTP = speakeasy.totp({
      secret: foundToken.secret,
      encoding: 'base32',
    });
    console.log('Generated OTP:', generatedOTP);

    // Verify the entered OTP
    const verified = speakeasy.totp.verify({
      secret: foundToken.secret,
      encoding: 'base32',
      token: token,
      window: 3
    });

    console.log('Verification Result:', verified);

    if (!verified) {
      console.log('OTP verification failed');
      return res.status(403).json({
        status: "error",
        message: "Verification failed. Please check your token.",
      });
    }

    foundToken.authIsSet = true;
    await foundToken.save();

    return res.status(200).json({
      status: "success",
      message: "Verification successful",
      verified: verified,
    });
  } catch (error) {
    console.error('Error during verification:', error);
    return res.status(500).json({
      status: "error",
      message: "Server error during verification",
    });
  }
};




// const handleGeneratePDF = async () => {
//   const doc = new jsPDF({
//     orientation: "portrait",
//     unit: "mm",
//     format: [400, 310],
//   });

//   const headers = [
//     ["ID", "User Name", "Product Name", "Brand", "Image", "Price", "Date"],
//   ];

//   // Map data to rows for the PDF table
//   const rows = data.map((item) => [
//     item.ID,
//     item.userName,
//     item.ProductName,
//     item.Brand,
//     item.Image,
//     item.Price,
//     item.Date,
//   ]);

//   console.log("Rows data:", rows);

//   // Load images for each product
//   const imagePromises = rows.map(async (row) => {
//     const imagePath = row[4];
//     const imgSrc = `http://localhost:8080/${imagePath}`;

//     try {
//       const img = await loadImage(imgSrc);
//       return img;
//     } catch (error) {
//       console.error("Failed to load image:", error);
//       return null;
//     }
//   });

//   const images = await Promise.all(imagePromises);
//   const validRows = rows.filter((row, index) => images[index] !== null);
//   console.log("Valid rows:", validRows);

//   if (validRows.length === 0) {
//     toast.error("No valid data available to generate PDF.");
//     return;
//   }

//   const userName = validRows.length > 0 ? validRows[0][1] : "default_user";
//   doc.text(`${userName} Car Product Details`, 10, 10);

//   // Encode data to be used in QR code
//   const allDataUrl = encodeURIComponent(JSON.stringify(validRows));
//   let qrCodeDataUrl;

//   try {
//     const responseQr = await axios.get(
//       `http://localhost:8080/api/viewQr?data=${allDataUrl}`
//     );
//     if (responseQr.status === 200) {
//       const qrCodeResponse = responseQr.data;
//       qrCodeDataUrl = qrCodeResponse.qrCodeDataUrl;
//     } else {
//       toast.error("Failed to fetch QR code from the backend.");
//     }
//   } catch (error) {
//     toast.error("Error fetching QR code data from the backend.");
//     return;
//   }

//   if (qrCodeDataUrl) {
//     doc.addImage(qrCodeDataUrl, "PNG", 150, 10, 60, 60);
//   }

//   autoTable(doc, {
//     head: headers,
//     body: validRows.map((row) => [
//       row[0],
//       row[1],
//       row[2],
//       row[3],
//       "",
//       row[5],
//       row[6],
//     ]),
//     startY: 70,
//     theme: "grid",
//     margin: { top: 30, left: 10, right: 10 },
//     styles: { cellPadding: 6, fontSize: 10 },
//     didDrawCell: (data) => {
//       if (data.section === "body") {
//         if (data.column.index === 4) {
//           const imageIndex = data.row.index;
//           const image = images[imageIndex];
//           if (image) {
//             const xPos = data.cell.x + 10;
//             const yPos = data.cell.y + 5;
//             const imgWidth = 10;
//             const imgHeight = 10;
//             doc.addImage(image, "PNG", xPos, yPos, imgWidth, imgHeight);
//           }
//         }
//       }
//     },
//   });

//   // Ensure the correct user ID is being used in the PDF file name
//   const userID = validRows[0][0]; // The ID from the first row
//   if (!userID) {
//     toast.error("User ID is missing for the PDF file.");
//     return;
//   }

//   const pdfName = `${userID}_table.pdf`;
//   doc.save(pdfName);

//   // After PDF is saved, generate the URL for the PDF
//   const pdfUrl = `http://localhost:8080/pdfs/${pdfName}`;
//   console.log("Generated PDF URL:", pdfUrl);
// };

//single product pfd function handle --------------------------------------------------------------------------------

// const handleGeneratePDF = async () => {
//   const doc = new jsPDF({
//     orientation: "portrait",
//     unit: "mm",
//     format: [400, 310],
//   });

//   const headers = [
//     ["ID", "User Name", "Product Name", "Brand", "Image", "Price", "Date"],
//   ];

//   const rows = data.map((item) => [
//     item.ID,
//     item.userName,
//     item.ProductName,
//     item.Brand,
//     item.Image,
//     item.Price,
//     item.Date,
//   ]);

//   console.log("Rows data:", rows);

//   // Load images for each product
//   const imagePromises = rows.map(async (row) => {
//     const imagePath = row[4];
//     const imgSrc = `http://localhost:8080/${imagePath}`;

//     try {
//       const img = await loadImage(imgSrc);
//       return img;
//     } catch (error) {
//       console.error("Failed to load image:", error);
//       return null;
//     }
//   });

//   const images = await Promise.all(imagePromises);
//   const validRows = rows.filter((row, index) => images[index] !== null);
//   console.log("Valid rows:", validRows);

//   if (validRows.length === 0) {
//     toast.error("No valid data available to generate PDF.");
//     return;
//   }

//   const userName = validRows.length > 0 ? validRows[0][1] : "default_user";
//   doc.text(`${userName} Car Product Details`, 10, 10);
//   const allDataUrl = encodeURIComponent(JSON.stringify(validRows));
//   let qrCodeDataUrl;
//   try {
//     const responseQr = await axios.get(
//       `http://localhost:8080/api/viewQr?data=${allDataUrl}`
//     );
//     console.log("responseQr", responseQr);
//     if (responseQr.status === 200) {
//       const qrCodeResponse = responseQr.data;
//       qrCodeDataUrl = qrCodeResponse.qrCodeDataUrl;
//       console.log("qrCodeDataUrl", qrCodeDataUrl);
//     } else {
//       console.error("QR Code API returned an error:", responseQr.statusText);
//       toast.error("Failed to fetch QR code from the backend.");
//     }
//   } catch (error) {
//     console.error("Error fetching QR code data:", error.response || error);
//     toast.error("Error fetching QR code data from the backend.");
//     return;
//   }
//   if (qrCodeDataUrl) {
//     doc.addImage(qrCodeDataUrl, "PNG", 150, 10, 50, 50);
//   }

//   autoTable(doc, {
//     head: headers,
//     body: validRows.map((row) => [
//       row[0],
//       row[1],
//       row[2],
//       row[3],
//       "",
//       row[5],
//       row[6],
//     ]),
//     startY: 70,
//     theme: "grid",
//     margin: { top: 30, left: 10, right: 10 },
//     styles: { cellPadding: 6, fontSize: 10 },
//     didDrawCell: (data) => {
//       if (data.section === "body") {
//         if (data.column.index === 4) {
//           const imageIndex = data.row.index;
//           const image = images[imageIndex];
//           if (image) {
//             const xPos = data.cell.x + 10;
//             const yPos = data.cell.y + 5;
//             const imgWidth = 10;
//             const imgHeight = 10;
//             doc.addImage(image, "PNG", xPos, yPos, imgWidth, imgHeight);
//           }
//         }
//       }
//     },
//   });

//   doc.save(`${userName}_table.pdf`);
//   console.log("PDF saved successfully");
// };

// Function to handle QR code scanning and display the image path
// const handleScanQRCode = async (scannedData) => {
//   try {
//     const data = JSON.parse(scannedData);
//     if (data.imagePath) {
//       alert(`Image path: ${data.imagePath}`);
//     } else {
//       alert("No image path found in the QR code.");
//     }
//   } catch (error) {
//     console.error("Failed to decode QR code:", error);
//     alert("Error reading the QR code.");
//   }
// };



const Token = require("../Model//TwoFactorAuthendicationToken");
const speakeasy = require("speakeasy");
const User = require("../Model/User");
const qrcode = require("qrcode");
const mongoose = require('mongoose');

exports.generateSecret = async (req, res, next) => {
  try {
    const getToken = res.locals.id;
    const getUser = await User.findById(getToken._id);

    const { state, otp } = req.body;

    if (state !== "enabled" && state !== "disabled") {
      return res.status(400).json({
        status: "error",
        message: "Invalid state, must be 'enabled' or 'disabled'",
      });
    }

    if (state === "enabled") {
      // Enable 2FA
      const secretToken = speakeasy.generateSecret({ length: 20 });

      if (!secretToken || !secretToken.base32) {
        return res.status(500).json({
          status: "error",
          message: "Failed to generate secret token",
        });
      }

      const existingToken = await Token.findOne({ userId: getUser._id });

      if (existingToken) {
        existingToken.secret = secretToken.base32;
        existingToken.authIsSet = false; // Not yet confirmed, needs OTP verification
        await existingToken.save();
      } else {
        await Token.create({
          secret: secretToken.base32,
          userId: getUser._id,
          authIsSet: false,  // Set it to false, awaiting confirmation
        });
      }

      const otpauthUrl = speakeasy.otpauthURL({
        secret: secretToken.base32,
        label: `User Id: ${getUser.email}`,
        issuer: 'Car Product',
        algorithm: 'sha1',
        counter: 1,
      });

      // Generate the QR code
      qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
        if (err) {
          return res.status(500).json({
            status: "error",
            message: "Error generating QR code",
          });
        }

        return res.status(200).json({
          status: "success",
          message: "2FA is ready. Scan the QR code and enter the OTP to confirm.",
          qrCode: qrCodeImageUrl,
          token: secretToken.base32, // Send the secret token for OTP verification later
        });
      });
    } else if (state === "disabled") {
      // Disable 2FA
      const existingToken = await Token.findOne({ userId: getUser._id });

      if (!existingToken || !existingToken.secret) {
        return res.status(400).json({
          status: "error",
          message: "No 2FA is currently enabled for this account.",
        });
      }

      // Verify OTP to disable 2FA
      const verified = speakeasy.totp.verify({
        secret: existingToken.secret,
        encoding: 'base32',
        token: otp, // Provided OTP from the user
      });

      if (!verified) {
        return res.status(400).json({
          status: "error",
          message: "Invalid OTP. Please try again.",
        });
      }

      // Disable 2FA by removing the secret from the database
      existingToken.secret = null;
      existingToken.authIsSet = false; // Mark 2FA as disabled
      await existingToken.save();

      return res.status(200).json({
        status: "success",
        message: "2FA has been successfully disabled.",
      });
    }
  } catch (error) {
    console.error("Error generating secret:", error);
    return res.status(400).json({
      status: "error",
      message: error.message,
      stack: error.stack,
    });
  }
};


exports.TwoFactorVerifyToken = async (req, res, next) => {
  try {
    const userId = res.locals.id;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        status: "error",
        message: "OTP token is required",
      });
    }
    const userIdObj = new mongoose.Types.ObjectId(userId);
    const foundToken = await Token.findOne({ userId: userIdObj });

    if (!foundToken) {
      return res.status(404).json({
        status: "error",
        message: "Token not found for the user",
      });
    }
    const verified = speakeasy.totp.verify({
      secret: foundToken.secret,
      encoding: 'base32',
      token: token,
      window: 3,
    });
    if (!verified) {
      return res.status(403).json({
        status: "error",
        message: "Verification failed. Please check your token.",
      });
    }
    foundToken.authIsSet = true;
    await foundToken.save();

    return res.status(200).json({
      status: "success",
      message: "Verification successful",
      verified: true,
    });
  } catch (error) {
    console.error('Error during verification:', error);
    return res.status(500).json({
      status: "error",
      message: "Server error during verification",
    });
  }
};


// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         const userId = res.locals.id;
//         const { token } = req.body;

//         if (!token) {
//             return res.status(400).json({
//                 status: "error",
//                 message: "OTP token is required",
//             });
//         }

//         console.log('Received userId:', userId);
//         console.log('Received OTP:', token);

//         const userIdObj = new mongoose.Types.ObjectId(userId);
//         console.log('Converted userId to ObjectId:', userIdObj);

//         const foundToken = await Token.findOne({ userId: userIdObj });

//         if (!foundToken) {
//             console.log('Token not found for the user');
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found for the user",
//             });
//         }
//         console.log('Stored Secret from DB:', foundToken.secret);
//         // Generate OTP from the stored secret
//         const generatedOTP = speakeasy.totp({
//             secret: foundToken.secret,
//             encoding: 'base32',
//         });
//         console.log('Generated OTP:', generatedOTP);

//         // Verify the entered OTP
//         const verified = speakeasy.totp.verify({
//             secret: foundToken.secret,
//             encoding: 'base32',
//             token: token,
//             window: 3
//         });

//         console.log('Verification Result:', verified);

//         if (!verified) {
//             console.log('OTP verification failed');
//             return res.status(403).json({
//                 status: "error",
//                 message: "Verification failed. Please check your token.",
//             });
//         }
//         foundToken.authIsSet = true;
//         await foundToken.save();

//         return res.status(200).json({
//             status: "success",
//             message: "Verification successful",
//             verified: verified,
//         });
//     } catch (error) {
//         console.error('Error during verification:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification",
//         });
//     }
// };


// exports.TwoFactorVerifyToken = async (req, res, next) => {
//     try {
//         const userId = res.locals.id;
//         const { otp } = req.body;
//         console.log('otp', otp)

//         if (!otp) {
//             return res.status(400).json({
//                 status: "error",
//                 message: "OTP token is required",
//             });
//         }


//         console.log("User ID:", userId);
//         console.log("OTP Token:", otp);

//         const userIdObj = new mongoose.Types.ObjectId(userId);
//         const foundToken = await Token.findOne({ userId: userIdObj });

//         if (!foundToken) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found for the user",
//             });
//         }

//         // Debug: Check the found secret
//         console.log("Stored Secret:", foundToken.secret);

//         const verified = speakeasy.totp.verify({
//             secret: foundToken.secret,
//             encoding: 'base32',
//             otp: otp,
//             window: 3,
//         });

//         if (!verified) {
//             return res.status(403).json({
//                 status: "error",
//                 message: "Verification failed. Please check your token.",
//             });
//         }

//         foundToken.authIsSet = true;
//         await foundToken.save();

//         return res.status(200).json({
//             status: "success",
//             message: "Verification successful",
//             verified: true,
//             data: verified
//         });
//     } catch (error) {
//         console.error('Error during verification:', error);
//         return res.status(500).json({
//             status: "error",
//             message: "Server error during verification",
//         });
//     }
// };


exports.verifyOtp = async (req, res) => {
  const { otp, token } = req.body;

  try {
    const getToken = res.locals.id;
    const getUser = await User.findById(getToken._id);

    // Retrieve the token from the database
    const existingToken = await Token.findOne({ userId: getUser._id });
    if (!existingToken) {
      return res.status(404).json({
        status: "error",
        message: "No 2FA token found for this user.",
      });
    }

    // Verify the OTP using the stored secret
    const isVerified = speakeasy.totp.verify({
      secret: existingToken.secret,
      encoding: 'base32',
      token: otp,
    });

    if (!isVerified) {
      return res.status(400).json({
        status: "error",
        message: "Verification failed. Please check your token.",
      });
    }

    // If OTP is correct, enable 2FA
    existingToken.authIsSet = true;
    await existingToken.save();
    return res.status(200).json({
      status: "success",
      message: "2FA enabled successfully!",
    });

  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res.status(500).json({
      status: "error",
      message: "There was an error verifying the OTP.",
    });
  }
};

exports.getTwoFactorStatus = async (req, res, next) => {
  try {
    const getToken = res.locals.id;

    // Fetch the user based on the token information
    const getUser = await User.findById(getToken._id);

    if (!getUser) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    // Check if there is a token record for this user
    const existingToken = await Token.findOne({ userId: getUser._id });

    if (!existingToken) {
      return res.status(404).json({
        status: "error",
        message: "2FA not set up for this user.",
      });
    }

    // Return the current status of 2FA for the user
    return res.status(200).json({
      status: "success",
      message: "2FA status fetched successfully.",
      data: {
        authIsSet: existingToken.authIsSet, // true if 2FA is enabled, false if disabled
        userId: getUser._id,
        email: getUser.email,
        twoFactorStatus: existingToken.authIsSet ? 'enabled' : 'disabled',
      }
    });
  } catch (error) {
    console.error("Error fetching 2FA status:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching 2FA status",
    });
  }
};
