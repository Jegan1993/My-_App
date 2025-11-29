const express = require("express");
const router = express.Router();
const userRegister = require("../Controller/UserController")
const forgetPassword = require("../Controller/ForgetPassword")
const carProduct = require("../Controller/CarController")
const imageRouter = require("../Controller/ImageController")
const verifyToken = require("../AuthInfo/VerifyToken")
const authenticationController = require("../Controller/twoFactorAuthendication")
const upload = require("../MulterInfo/multer")
//login router
router.put("/updateresimg", verifyToken, upload.single("image"), userRegister.updateImage)
router.post("/register", userRegister.Register)
router.post("/login", userRegister.Login)
router.post("/forgetPassword", forgetPassword.ForgetPassword)
router.post("/forgetPassword/:token", forgetPassword.NewPassword)
// afterlogin
router.post("/changepassword/:token", userRegister.changepassword)
router.get("/getUserImage/", verifyToken, userRegister.getProfileImage)
router.post("/verifyotp/:token", userRegister.verifyOTP)
//image router 
router.post("/image", verifyToken, imageRouter.createImage)
//router.post("/getUserImage/", verifyToken, upload.single("image"), imageRouter.postUserImage)
// router.get("/getUserImage/:userId", imageRouter.getProfileImage)
router.put("/image/:id", upload.single("image"), imageRouter.updateImage)
router.delete("/image/:_id", imageRouter.deleteImage)
//car router
router.post("/create", verifyToken, upload.single("image"), carProduct.create)
//router.get("/TotalData", carProduct.pagination)
router.get("/view", carProduct.getData)
//router.get("/viewQr", carProduct.getQrData)
router.get("/getId/:id", carProduct.getProductId)
router.get("/create", verifyToken, carProduct.create)
//search
router.get("/viewData/:key", carProduct.searchData)
// router.put("/update/:id", upload.single("image"), carProduct.update)
//router.put("/update/:id", upload.single("Image"), carProduct.update);
router.put("/update/:id", upload.single("image"), carProduct.update);
router.delete("/delete/:_id", upload.single("image"), carProduct.deleteData)
//2F Authendication
router.post("/generateSecret", verifyToken, authenticationController.generateSecret);
router.post("/verify-token", verifyToken, authenticationController.TwoFactorVerifyToken);
router.get("/getProfile", verifyToken, authenticationController.getTwoFactorStatus);
router.post("/verifyOtp", verifyToken, authenticationController.verifyOtp);


module.exports = router