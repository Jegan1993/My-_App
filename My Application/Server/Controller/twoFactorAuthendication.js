
const speakeasy = require("speakeasy");
const User = require("../Model/User");
const qrcode = require("qrcode");
const mongoose = require('mongoose');

//otp use to generate token function

// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById(getToken._id);

//         console.log('getUser:', getUser);

//         const { state, otp } = req.body;

//         console.log('State:', state);

//         if (state !== 'enabled' && state !== 'disabled') {
//             return res.status(400).json({
//                 status: "error",
//                 message: "Invalid state, must be 'enabled' or 'disabled'",
//             });
//         }

//         if (state === 'disabled') {
//             // Disable 2FA logic
//             const existingToken = await Token.findOne({ userId: getUser._id });

//             if (!existingToken) {
//                 return res.status(404).json({
//                     status: "error",
//                     message: "No secret token found for the user.",
//                 });
//             }

//             if (otp) {
//                 const verified = speakeasy.totp.verify({
//                     secret: existingToken.secret,
//                     encoding: 'base32',
//                     token: otp,
//                 });

//                 if (!verified) {
//                     return res.status(400).json({
//                         status: "error",
//                         message: "Invalid OTP. Please try again.",
//                     });
//                 }

//                 // OTP verified successfully, disable 2FA
//                 existingToken.secret = null;
//                 existingToken.authIsSet = false;
//                 await existingToken.save({ validateBeforeSave: false });

//                 return res.status(200).json({
//                     status: "success",
//                     message: "2FA disabled successfully. Token cleared and authIsSet set to false.",
//                 });
//             } else {
//                 return res.status(400).json({
//                     status: "error",
//                     message: "OTP is required to disable 2FA.",
//                 });
//             }
//         } else if (state === 'enabled') {
//             // Enable 2FA logic
//             const existingToken = await Token.findOne({ userId: getUser._id });

//             if (existingToken) {
//                 // Existing token, verify OTP first
//                 if (otp) {
//                     const verified = speakeasy.totp.verify({
//                         secret: existingToken.secret,
//                         encoding: 'base32',
//                         token: otp,
//                     });

//                     if (!verified) {
//                         return res.status(400).json({
//                             status: "error",
//                             message: "Invalid OTP. Please try again.",
//                         });
//                     }

//                     // OTP verified successfully, enable 2FA
//                     const secretToken = speakeasy.generateSecret({ length: 20 });
//                     console.log('Updated Secret:', secretToken.base32);

//                     existingToken.secret = secretToken.base32;
//                     existingToken.authIsSet = true;
//                     await existingToken.save();

//                     const otpauthUrl = speakeasy.otpauthURL({
//                         secret: secretToken.base32,
//                         label: `User Id: ${getUser.email}`,
//                         issuer: 'Car Product',
//                         algorithm: 'sha1',
//                         counter: 1,
//                     });

//                     qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//                         if (err) {
//                             return res.status(500).json({
//                                 status: "error",
//                                 message: "Error generating QR code",
//                             });
//                         }

//                         return res.status(200).json({
//                             status: "success",
//                             message: "2FA enabled successfully",
//                             token: secretToken.base32,
//                             tokenId: existingToken.id,
//                             qrCode: qrCodeImageUrl,
//                             otpauthUrl,
//                         });
//                     });
//                 } else {
//                     return res.status(400).json({
//                         status: "error",
//                         message: "OTP is required to enable 2FA.",
//                     });
//                 }
//             } else {
//                 // No existing token, generate a new one
//                 const secretToken = speakeasy.generateSecret({ length: 20 });
//                 console.log('Generated Secret:', secretToken.base32);

//                 if (!secretToken || !secretToken.base32) {
//                     return res.status(500).json({
//                         status: "error",
//                         message: "Failed to generate secret token",
//                     });
//                 }

//                 const token = await Token.create({
//                     secret: secretToken.base32,
//                     userId: getUser._id,
//                     authIsSet: true,
//                 });

//                 const otpauthUrl = speakeasy.otpauthURL({
//                     secret: secretToken.base32,
//                     label: `User Id: ${getUser.email}`,
//                     issuer: 'Car Product',
//                     algorithm: 'sha1',
//                     counter: 1,
//                 });

//                 qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//                     if (err) {
//                         return res.status(500).json({
//                             status: "error",
//                             message: "Error generating QR code",
//                         });
//                     }

//                     return res.status(201).json({
//                         status: "success",
//                         message: "2FA enabled successfully",
//                         token: secretToken.base32,
//                         tokenId: token.id,
//                         qrCode: qrCodeImageUrl,
//                         otpauthUrl,
//                     });
//                 });
//             }
//         }
//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//             stack: error.stack,
//         });
//     }
// };

// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById(getToken._id);

//         console.log('getUser:', getUser);

//         const { state, otp } = req.body;

//         console.log('State:', state);

//         if (state !== 'enabled' && state !== 'disabled') {
//             return res.status(400).json({
//                 status: "error",
//                 message: "Invalid state, must be 'enabled' or 'disabled'",
//             });
//         }

//         if (state === 'disabled') {
//             // Disable 2FA logic
//             const existingToken = await Token.findOne({ userId: getUser._id });

//             if (!existingToken) {
//                 return res.status(404).json({
//                     status: "error",
//                     message: "No secret token found for the user.",
//                 });
//             }

//             if (otp) {
//                 const verified = speakeasy.totp.verify({
//                     secret: existingToken.secret,
//                     encoding: 'base32',
//                     token: otp,
//                 });

//                 if (!verified) {
//                     return res.status(400).json({
//                         status: "error",
//                         message: "Invalid OTP. Please try again.",
//                     });
//                 }

//                 // OTP verified successfully, disable 2FA
//                 existingToken.secret = null;
//                 existingToken.authIsSet = false;
//                 await existingToken.save({ validateBeforeSave: false });

//                 return res.status(200).json({
//                     status: "success",
//                     message: "2FA disabled successfully. Token cleared and authIsSet set to false.",
//                 });
//             } else {
//                 return res.status(400).json({
//                     status: "error",
//                     message: "OTP is required to disable 2FA.",
//                 });
//             }
//         } else if (state === 'enabled') {
//             // Enable 2FA logic
//             const existingToken = await Token.findOne({ userId: getUser._id });

//             // Generate a new secret token if no existing token is found
//             const secretToken = speakeasy.generateSecret({ length: 20 });
//             console.log('Generated Secret:', secretToken.base32);

//             if (!secretToken || !secretToken.base32) {
//                 return res.status(500).json({
//                     status: "error",
//                     message: "Failed to generate secret token",
//                 });
//             }

//             if (existingToken) {
//                 // If the token already exists, just update the secret
//                 existingToken.secret = secretToken.base32;
//                 existingToken.authIsSet = true;
//                 await existingToken.save();
//             } else {
//                 // Create a new token if no existing token was found
//                 await Token.create({
//                     secret: secretToken.base32,
//                     userId: getUser._id,
//                     authIsSet: true,
//                 });
//             }

//             const otpauthUrl = speakeasy.otpauthURL({
//                 secret: secretToken.base32,
//                 label: `User Id: ${getUser.email}`,
//                 issuer: 'Car Product',
//                 algorithm: 'sha1',
//                 counter: 1,
//             });

//             qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//                 if (err) {
//                     return res.status(500).json({
//                         status: "error",
//                         message: "Error generating QR code",
//                     });
//                 }

//                 // Now, send the QR code and secret token back to the user
//                 return res.status(201).json({
//                     status: "success",
//                     message: "2FA enabled successfully. Please scan the QR code and provide the OTP to confirm.",
//                     token: secretToken.base32,
//                     qrCode: qrCodeImageUrl,
//                     otpauthUrl,
//                 });
//             });
//         }
//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//             stack: error.stack,
//         });
//     }
// };


// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById(getToken._id);

//         const { state } = req.body;

//         if (state !== "enabled" && state !== "disabled") {
//             return res.status(400).json({
//                 status: "error",
//                 message: "Invalid state, must be 'enabled' or 'disabled'",
//             });
//         }

//         if (state === "enabled") {
//             // Generate 2FA secret token
//             const secretToken = speakeasy.generateSecret({ length: 20 });

//             if (!secretToken || !secretToken.base32) {
//                 return res.status(500).json({
//                     status: "error",
//                     message: "Failed to generate secret token",
//                 });
//             }

//             // Store the secret token for the user in the database
//             const existingToken = await Token.findOne({ userId: getUser._id });
//             if (existingToken) {
//                 existingToken.secret = secretToken.base32;
//                 existingToken.authIsSet = false; // Not yet confirmed (OTP will confirm this)
//                 await existingToken.save();
//             } else {
//                 await Token.create({
//                     secret: secretToken.base32,
//                     userId: getUser._id,
//                     authIsSet: false,
//                 });
//             }

//             // Generate OTP Auth URL
//             const otpauthUrl = speakeasy.otpauthURL({
//                 secret: secretToken.base32,
//                 label: `User Id: ${getUser.email}`,
//                 issuer: 'Car Product', // Adjust your issuer here
//                 algorithm: 'sha1',
//                 counter: 1,
//             });

//             // Generate the QR code from the OTP Auth URL
//             qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//                 if (err) {
//                     return res.status(500).json({
//                         status: "error",
//                         message: "Error generating QR code",
//                     });
//                 }

//                 // Send the QR code and secret token to the user
//                 return res.status(200).json({
//                     status: "success",
//                     message: "2FA is ready. Scan the QR code and enter the OTP to confirm.",
//                     qrCode: qrCodeImageUrl,
//                     token: secretToken.base32, // Send the secret token for OTP verification later
//                 });
//             });
//         } else {
//             return res.status(400).json({
//                 status: "error",
//                 message: "State should be 'enabled' to generate 2FA secret.",
//             });
//         }
//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//             stack: error.stack,
//         });
//     }
// };


// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById(getToken._id);

//         const { state, otp } = req.body;

//         if (state !== "enabled" && state !== "disabled") {
//             return res.status(400).json({
//                 status: "error",
//                 message: "Invalid state, must be 'enabled' or 'disabled'",
//             });
//         }

//         if (state === "enabled") {
//             // Generate 2FA secret token
//             const secretToken = speakeasy.generateSecret({ length: 20 });

//             if (!secretToken || !secretToken.base32) {
//                 return res.status(500).json({
//                     status: "error",
//                     message: "Failed to generate secret token",
//                 });
//             }

//             // Store the secret token for the user in the database
//             const existingToken = await Token.findOne({ userId: getUser._id });
//             if (existingToken) {
//                 existingToken.secret = secretToken.base32;
//                 existingToken.authIsSet = false; // Not yet confirmed (OTP will confirm this)
//                 await existingToken.save();
//             } else {
//                 await Token.create({
//                     secret: secretToken.base32,
//                     userId: getUser._id,
//                     authIsSet: false,
//                 });
//             }

//             // Generate OTP Auth URL
//             const otpauthUrl = speakeasy.otpauthURL({
//                 secret: secretToken.base32,
//                 label: `User Id: ${getUser.email}`,
//                 issuer: 'Car Product', // Adjust your issuer here
//                 algorithm: 'sha1',
//                 counter: 1,
//             });

//             // Generate the QR code from the OTP Auth URL
//             qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//                 if (err) {
//                     return res.status(500).json({
//                         status: "error",
//                         message: "Error generating QR code",
//                     });
//                 }

//                 // Send the QR code and secret token to the user
//                 return res.status(200).json({
//                     status: "success",
//                     message: "2FA is ready. Scan the QR code and enter the OTP to confirm.",
//                     qrCode: qrCodeImageUrl,
//                     token: secretToken.base32, // Send the secret token for OTP verification later
//                 });
//             });
//         } else if (state === "disabled") {
//             // If 2FA is to be disabled, we need to verify the provided OTP
//             const existingToken = await Token.findOne({ userId: getUser._id });

//             if (!existingToken || !existingToken.secret) {
//                 return res.status(400).json({
//                     status: "error",
//                     message: "No 2FA is currently enabled for this account.",
//                 });
//             }

//             // Verify the OTP using the stored secret
//             const verified = speakeasy.totp.verify({
//                 secret: existingToken.secret,
//                 encoding: 'base32',
//                 token: otp, // Provided OTP from the user
//             });

//             if (!verified) {
//                 return res.status(400).json({
//                     status: "error",
//                     message: "Invalid OTP. Please try again.",
//                 });
//             }

//             // Disable 2FA by removing the secret from the database
//             existingToken.secret = null;
//             existingToken.authIsSet = false; // Mark 2FA as disabled
//             await existingToken.save();

//             return res.status(200).json({
//                 status: "success",
//                 message: "2FA has been successfully disabled.",
//             });
//         } else {
//             return res.status(400).json({
//                 status: "error",
//                 message: "State should be 'enabled' or 'disabled'.",
//             });
//         }
//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//             stack: error.stack,
//         });
//     }
// };
// exports.generateSecret = async (req, res, next) => {
//     try {
//         const getToken = res.locals.id;
//         const getUser = await User.findById({ _id: getToken._id });

//         // Generate a new secret token
//         const secretToken = speakeasy.generateSecret({ length: 20 });

//         if (!secretToken || !secretToken.base32) {
//             return res.status(500).json({
//                 status: "error",
//                 message: "Failed to generate secret token",
//             });
//         }

//         const existingToken = await User.findOne({ _id: getUser._id });

//         // Store the generated secret in the database
//         if (existingToken) {
//             existingToken.secret = secretToken.base32; // Store the generated base32 secret
//             existingToken.authIsSet = true;
//             await existingToken.save();
//         } else {
//             await User.create({
//                 secret: secretToken.base32, // Store the generated base32 secret
//                 userId: getUser._id,
//                 authIsSet: true,
//             });
//         }

//         // Generate the OTP URL using the same secret
//         const otpauthUrl = speakeasy.otpauthURL({
//             secret: secretToken.base32,  // Use the generated secret here
//             label: `User Id: ${getUser.email}`,
//             issuer: 'Car Product',
//             algorithm: 'sha1',
//             counter: 1,
//         });

//         console.log('otpauthUrl', otpauthUrl);

//         // Generate the QR code
//         qrcode.toDataURL(otpauthUrl, (err, qrCodeImageUrl) => {
//             if (err) {
//                 return res.status(500).json({
//                     status: "error",
//                     message: "Error generating QR code",
//                 });
//             }

//             return res.status(200).json({
//                 status: "success",
//                 message: "2FA is ready. Scan the QR code and enter the OTP to confirm.",
//                 qrCode: qrCodeImageUrl,
//                 token: secretToken.base32,  // Include the secret token to allow OTP verification
//                 getUser,
//             });
//         });
//     } catch (error) {
//         console.error("Error generating secret:", error);
//         return res.status(400).json({
//             status: "error",
//             message: error.message,
//             stack: error.stack,
//         });
//     }
// };

exports.generateSecret = async (req, res, next) => {
    try {
        const getToken = res.locals.id;
        const getUser = await User.findById({ _id: getToken._id });

        // Generate a new secret token
        const secretToken = speakeasy.generateSecret({ length: 20 });
        console.log('secretToken---', secretToken)
        if (!secretToken || !secretToken.base32) {
            return res.status(500).json({
                status: "error",
                message: "Failed to generate secret token",
            });
        }

        const existingToken = await User.findOne({ _id: getUser._id });

        // Store the generated secret in the database
        if (existingToken) {
            existingToken.secret = secretToken.base32; // Store the generated base32 secret
            existingToken.authIsSet = true;
            await existingToken.save();
        } else {
            await User.create({
                secret: secretToken.base32, // Store the generated base32 secret
                userId: getUser._id,
                authIsSet: true,
            });
        }

        // Manually construct the OTP Auth URL
        const otpauthUrl = `otpauth://totp/User%20Id%3A%20${encodeURIComponent(getUser.email)}?secret=${secretToken.base32}&issuer=${encodeURIComponent(getUser.userName)}&algorithm=SHA1&counter=1`;

        console.log('otpauthUrl', otpauthUrl);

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
                token: secretToken.base32,  // Include the secret token to allow OTP verification

            });
        });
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

        const foundToken = await User.findOne({ _id: userId });


        if (!foundToken || !foundToken.secret) {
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

        foundToken.authIsSet = false;

        foundToken.secret = null;
        await foundToken.save();

        return res.status(200).json({
            status: "success",
            message: "Verification successful. 2FA setup is complete.",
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
//         const userIdObj = new mongoose.Types.ObjectId(userId);
//         const foundToken = await User.findOne({ userId: userIdObj });

//         if (!foundToken) {
//             return res.status(404).json({
//                 status: "error",
//                 message: "Token not found for the user",
//             });
//         }
//         const verified = speakeasy.totp.verify({
//             secret: foundToken.secret,
//             encoding: 'base32',
//             token: token,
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
        const existingToken = await User.findOne({ _id: getUser._id });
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
            isVerified: true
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
        const existingToken = await User.findOne({ _id: getUser._id });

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
                twoFactorStatus: existingToken.authIsSet ? 'true' : 'false',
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
