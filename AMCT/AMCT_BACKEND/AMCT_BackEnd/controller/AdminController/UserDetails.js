const UserSchema = require("../../model/AdminModel/CreateUser")
const userInvestorSchema = require("../../model/UserModel/UserDetails")
const Secret = require("../../Encryptor")
const CryptoJS = require("crypto-js")





exports.usercount = async (req, res) => {
  try {
    const users = await UserSchema.find().sort({ _id: -1 });

    const data = {
      users,
      length: users.length,
    }


    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    res.json({
      encryptedPassword
    });

    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.userEdit = async (req, res) => {
  try {

    const { id,
      UserName,
      Password,
      Email,
      MobileNumber,
      Address,
    CountryCode } = req.body;

    if (!id || !UserName || !Password || !Email || !MobileNumber || !Address) {
      res.status(400).json({
        ErrorMessage: "Require All Field"
      });
    }

    const updatedUser = await UserSchema.findByIdAndUpdate(
      id,
      {
        $set: {
          UserName,
          Password,
          Email,
          MobileNumber,
          Address,
          CountryCode
        }
      },
      { new: true }
    );

    await updatedUser.save()

    return res.status(200).json({
      status: true,
      message: "User Update Success"
    })


  } catch (error) {
    res.status(500).json({
      ErrorMessage: error.message
    });
  }
}


exports.userDelete = async (req, res) => {
  try {

    const { id } = req.body;

    if (!id) {
      res.status(400).json({
        message: "Require All Field"
      });
    }

    const DeleteUser = await UserSchema.findByIdAndDelete(id);

    return res.send({
      status: true,
      message: "User Delete Success"
    })


  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


exports.SearchUser = async (req, res) => {

  try {

    const query = req.query.q

    const FindUser = await UserSchema.find({ Email: { $regex: query, $options: "i" } }).sort({ _id: -1 })



    const data = {
      message: "true",
      user: FindUser
    }


    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    return res.status(200).json({
      encryptedPassword
    })

  } catch (error) {

    return res.status(500).json({
      message: error.message
    })

  }
}


exports.userInvestor = async (req, res) => {
  try {

    const FindInvestor = await userInvestorSchema.find().sort({ _id: -1 });

    if (!FindInvestor) {
      return res.status(400).json({
        message: "Investor not found "
      })
    }

    const InvestorLength = FindInvestor.length


    const data = {
      length: InvestorLength,
      Investor: FindInvestor,
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    res.json({
      encryptedPassword
    });



  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}
