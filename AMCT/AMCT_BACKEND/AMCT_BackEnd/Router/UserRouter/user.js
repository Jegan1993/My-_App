const express = require("express")
const router = express.Router()
const loginData = require("../../controller/UserController/User")
const investorUser = require("../../controller/UserController/UserInvestor")
const verifyToken = require("../../JWT/Jwtverify")
router.post("/login", loginData.loginUser)
router.post("/verifyOtp", loginData.verifyOtp)
router.post("/forgotPassword", loginData.forgotPassword)
router.post("/ResetOtp", loginData.ResetOtp)
router.post("/resetPassword/:token", loginData.resetPassword)
router.post("/resendOtp", loginData.resendOtp)
router.get("/getUserData", loginData.getUserData)
router.get("/getUserDataId/:id", loginData.getUserDataid)
router.get("/getUserPackage/:id", loginData.getUserPackageDataid)
router.get("/getAllocationUserId/:id", loginData.getAllocationUserId)
router.get('/getUserWithPackages/:id', loginData.getUserWithPackageDetails);
router.get('/getAllPackages', loginData.getAllPackage);
router.post("/userInvestor", investorUser.createInvestor)
router.get("/packageList", loginData.PackageAll)
router.get("/getPackageID/:id", loginData.getPackageID)

//router.get("/getUseProfit/:id", loginData.OverAllTotalProfit)



module.exports = router