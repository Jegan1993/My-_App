require("dotenv").config();
const express = require("express")
const router = express.Router();
const loginController = require("../Controller/Login")
const passwordResetController = require("../Controller/passwpordResetController")
const RegisterController = require("../Controller/RegisterController")
const verifyToken = require("../Auth/VeriftToken")
router.post("/password-reset", passwordResetController.resetPassword)
router.post('/verifyOTP', RegisterController.verifyOTP);
router.post("/register", RegisterController.register)
router.post("/login", loginController.loginController)
router.post("/passwordreset/:token", passwordResetController.changepassword)

router.get("/token", verifyToken, (req, res) => {
  res.json({ message: `welcom,${req.user.email}! This is protected data` });
});
module.exports = router; 