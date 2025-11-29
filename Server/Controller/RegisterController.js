const register = require("../Models/Register")
const randomstring = require('randomstring');
const sendEmail = require("../Utils/Mail");
const CryptoJS = require("crypto-js");
const generateOTP = () => {
    return randomstring.generate({
        length: 6,
        charset: 'numeric'
    });
}
exports.register = async (req, res) => {
    console.log("Request fields:", req.body);
    console.log("Uploaded file:", req.file);

    const { email, password } = req.body;
    const otp = generateOTP();
    const Register = await register.findOne({ email: email });

    if (!Register) {
        const hashedPassword = CryptoJS.AES.encrypt(password, process.env.SECRET_KEY).toString();
        const newRegister = new register({
            email,
            password: hashedPassword,
            otp,

        });

        const result = await newRegister.save();
        console.log("result", result);
        let resp = await sendEmail(
            email,
            'Your Email OTP',
            `<p>Your OTP is: <strong>${otp}</strong></p>`,
        );

        return res.status(200).json({ message: "User Created", result, otp: 'OTP sent successfully' });
    }
    res.status(400).json({ message: "User already exists" });
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const newOTP = await register.findOne({ otp: otp });

        if (newOTP) {

            const updatOtp = await register.findOneAndUpdate({ email: email }, { $set: { verifyotp: true, otp: "" } })
            res.status(200).json({ success: true, message: 'OTP verification successful', newOTP });
            console.log(updatOtp, "updateotp")
        } else {
            res.status(400).json({ success: false, error: 'Invalid OTP' });
        }
    } catch (error) {
        console.error('Error verifying OTP:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
};

