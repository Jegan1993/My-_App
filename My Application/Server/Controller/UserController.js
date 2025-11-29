const express = require("express")
const User = require("../Model/User")
const CryptoJS = require("crypto-js");
const getToken = require("../AuthInfo/generateToken")
const sendEmail = require("../MailInfo/OtpMail")
const randomstring = require('randomstring');
const axios = require("axios");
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
        if (!userName || !email) {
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

const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;

exports.Login = async (req, res) => {
    try {
        const { email, password, recaptchaToken } = req.body;
        const otp = generateOTP();
        if (!email) {
            return res.status(200).json({ status: false, message: "Email is required" });
        }
        if (!password) {
            return res.status(200).json({ status: false, message: "Password is required" });
        }
        // if (!recaptchaToken) {
        //     return res.status(200).json({ status: false, message: "reCAPTCHA token is required" });
        // }
        const verifyURL = `https://www.google.com/recaptcha/api/siteverify?secret=${RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`;

        const recaptchaResponse = await axios.post(verifyURL);
        const recaptchaData = recaptchaResponse.data;

        // if (!recaptchaData.success) {
        //     return res.status(400).json({ status: false, message: "reCAPTCHA verification failed" });
        // }

        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(200).json({ status: false, message: "User not found" });
        }
        const decryptedPassword = CryptoJS.AES.decrypt(user.password, process.env.SECRET_KEY).toString(CryptoJS.enc.Utf8);
        if (password !== decryptedPassword) {
            return res.status(200).json({ status: false, message: "Incorrect password" });
        }
        const token = getToken(user);

        if (!token) {
            return res.status(500).json({ status: false, message: "Failed to generate token" });
        }
        await User.findOneAndUpdate({ email: email }, { $set: { otp: otp } });
        return res.status(200).json({
            status: true,
            message: "Login successful",
            token,
            otp: 'OTP sent successfully'
        });
    } catch (error) {
        console.error("Error during login:", error);
        return res.status(500).json({ status: false, message: "Internal server error", error: error.message });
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