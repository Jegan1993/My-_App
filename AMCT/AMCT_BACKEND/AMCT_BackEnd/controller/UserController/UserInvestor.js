const UserInvestors = require("../../model/UserModel/UserDetails")
const CryptoJS = require("crypto-js")

const createInvestor = async (req, res) => {

  try {
    const bytes = CryptoJS.AES.decrypt(req.body.data, process.env.CRYPTO_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));

    const { Name, Mail, MobileNumber, Address, Interested_Package } = decryptedData;

    // console.log('decryptedData', decryptedData)

    const emailexists = await UserInvestors.findOne({ Mail })

    if (emailexists) {
      return res.status(200).json({
        status: false, message: "Email already exists"
      })
    }
    const MobileExists = await UserInvestors.findOne({ MobileNumber })
    if (MobileExists) {
      return res.status(200).json({
        status: false, message: "Mobile already exists"
      })
    }

    const User = new UserInvestors({
      Name,
      Mail,
      MobileNumber,
      Address,
      Interested_Package
    })

    await User.save()

    // res.status(200).json({ status: true, message: "Form submitted successfully" })

    const response = {
      status: true, message: "Form submitted successfully"
    };

    const encryptedResponse = CryptoJS.AES.encrypt(
      JSON.stringify(response),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({ data: encryptedResponse });

  } catch (error) {
    res.status(500).json({
      status: false, message: "internal server Error"
    })
  }
}
module.exports = { createInvestor }