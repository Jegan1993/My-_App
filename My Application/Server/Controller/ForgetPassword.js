const express = require("express");
const User = require("../Model/User");
const sendEmail = require("../MailInfo/ForgetPasswordMail");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken")
const getToken = require("../AuthInfo/generateToken")


exports.ForgetPassword = async (req, res) => {
    try {
        const { email } = req.body
        if (email === "") {
            res.status(200).json({ status: false, message: "Invalid Fields" })
        }
        const user = await User.findOne({ email: email });
        if (!user)
            return res.status(400).json("user with given email doesn't exist");

        // const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "40m" });

        const token = getToken(user);
        console.log("jwt", token)
        user.token = token;
        const saveToken = await user.save({ token: "" })
        if (!saveToken) {
            res.status(200).json({status:false,message: "invalid Token"})
        }
        const link = `http://localhost:3001/resetPassword/${token}`;
        await sendEmail("Passwordreset", link);
        res.status(200).json({ status: true, token: token, message: "password reset link send your email account" })
        console.log(link)
    } catch (error) {
        res.status(400).json({ status: false, message: "Server Error" });
        console.log(error);
    }
}
exports.NewPassword = async (req, res) => {
    
    try {

        const { newpassword, confrimpassword } = req.body
        if (newpassword === "" && confrimpassword === "") {
            return res.status(200).json({ status: false, message: "Invalid Data Fileds" })
        }
        const { token } = req.params
        if (!token) {
            return res.status(200).json({message: "invalid Token"})
        }
        const verifyToken = jwt.verify(token, process.env.SECRET_KEY)
        if (verifyToken.iat > verifyToken.exp) {
            return res.status(200).json({status:false,message:"token is expired"})
        }
        // console.log(newpassword, confrimpassword)
        if (newpassword !== confrimpassword) {
            return res.status(200).json({ status: false, message: "your Password Is Mismatch" })
        }
        const encryptPassword = CryptoJS.AES.encrypt(newpassword, process.env.SECRET_KEY).toString();
        // console.log(decryptedPassword, "decryptedPassword");
        const updatenewPassword = await User.findOneAndUpdate({ _id: verifyToken.id }, { $set: { password: encryptPassword, token: "" } })
        // console.log(updatenewPassword)
        return res.status(200).json({ status: true, data: updatenewPassword, message: "password reset success" })

    } catch (error) {
        return res.status(400).json({ status: false, message: "Server Error" });

    }
};


