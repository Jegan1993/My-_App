const express = require("express")
const Login = require("../Models/Register")
const generateToken = require("../Auth/GenereateToken")
const CryptoJS = require("crypto-js");


exports.loginController = async (req, res) => {

  const { email, password } = req.body;

  const user = await Login.findOne({ email: email });
  if (!user) {
    res.status(400).json({ message: "user not found" });
  }
  console.log(user)

  const decrypt = CryptoJS.AES.decrypt(user.password, process.env.SECRET_KEY).toString(CryptoJS.enc.Utf8);

  if (password === decrypt) {
    const token = generateToken(user);
    res.status(200).json({ message: "Your Password Is Correct", data: token })
  } else {
    res.status(400).json({ message: "Incorrect Password" })

  }
};

