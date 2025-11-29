const express = require("express");
const User = require("../Models/Register");
var mongoose = require('mongoose');
const sendEmail = require("../Utils/PasswordResetMail");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken")

exports.resetPassword = async (req, res) => {
    try {
        const { email } = req.body

        const user = await User.findOne({ email: email });
        if (!user)
            return res.status(400).send("user with given email doesn't exist");

        const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "40m" });
        console.log("jwt", token)
        user.token = token;
        const saveToken = await user.save({ token: "" })
        if (!saveToken) {
            res.send(message, "invalid Token")
        }

        const link = `http://localhost:3001/passwordreset/${token}`;
        await sendEmail("Passwordreset", link);

        res.status(200).json({ token: token, message: "password reset link send your email account" })
        console.log(link)
        // res.send("password reset link sent to your email account");
    } catch (error) {
        res.send("An error occured");
        console.log(error);
    }
}
exports.changepassword = async (req, res) => {

    try {

        const { newpassword, confrimpassword } = req.body

        const { token } = req.params

        if (!token) {
            res.send(message, "invalid Token")
        }

        const verifyToken = jwt.verify(token, process.env.SECRET_KEY)
        if (verifyToken.iat > verifyToken.exp) {
            res.send("token is expired")
        }
        console.log(newpassword, confrimpassword)
        // console.log(userid, token)
        if (newpassword !== confrimpassword) {
            res.send("password is mismatch")

        }
        const decryptedPassword = CryptoJS.AES.encrypt(newpassword, process.env.SECRET_KEY).toString();
        console.log(decryptedPassword, "decryptedPassword");
        const updatenewPassword = await User.findOneAndUpdate({ _id: verifyToken.id }, { $set: { password: decryptedPassword, token: "" } })
        console.log(updatenewPassword)
        res.send({ status: true, data: updatenewPassword, message: "password reset success" })

    } catch (error) {
        res.send("An error occured");
        console.log(error);
    }
};



