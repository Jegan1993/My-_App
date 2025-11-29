const TransactionSchema = require("../../model/AdminModel/Transacion")
const UserSchema = require("../../model/AdminModel/CreateUser")
const PackageSchema = require("../../model/AdminModel/PackageDetail")
const AdminSchema = require("../../model/AdminModel/adminuser")
const AddFundSchema = require("../../model/AdminModel/AddFund")
const CryptoJS = require("crypto-js")


exports.transaction = async (req, res) => {
  try {
    const { Email, Package, Amount } = req.body;

    if (!Email || !Package || !Amount) {
      return res.status(400).json({ Errormessage: "All fields are required" });
    }

    const numericAmount = parseFloat(Amount);

    const FindEmail = await UserSchema.findOne({ Email });
    if (!FindEmail) {
      return res.status(400).json({ Errormessage: "User Not Found" });
    }

    const FindPackage = await PackageSchema.findById(Package);
    if (!FindPackage) {
      return res.status(400).json({ Errormessage: "Package Not Found" });
    }


    const FindAdmin = await AdminSchema.find();
    if (!FindAdmin.length) {
      return res.status(400).json({ Errormessage: "Admin not found" });
    }


    const AdminBalance = await FindAdmin[0].Amount

    if (AdminBalance < Amount) {
      return res.status(400).json({
        Errormessage: "Insufficient Amount"
      })
    }


    FindEmail.balance += numericAmount;
    await FindEmail.save();

    FindAdmin[0].Amount -= numericAmount;
    await FindAdmin[0].save();

    FindAdmin[0].TotalFund += numericAmount
    await FindAdmin[0].save()

    const PackDuration = parseFloat(FindPackage.PackDuration)


    const convertUTCtoIST = () => {
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000;
      return new Date(now.getTime() + istOffset);
    };


    const CurrentTime = convertUTCtoIST()


    function addYearsToDate(dateString, yearsToAdd) {
      const date = new Date(dateString);
      date.setFullYear(date.getFullYear() + yearsToAdd);
      return date;
    }

    const Addtime = addYearsToDate(CurrentTime, PackDuration)


    const updatedUser = await UserSchema.findByIdAndUpdate(
      FindEmail._id,
      {
        $push: {
          Allocate: {
            PackageId: FindPackage._id,
            PackageName: FindPackage.PackageName,
            RiskScore: FindPackage.RiskScore,
            Description: FindPackage.Description,
            ExpectedReturns: FindPackage.ExpectedReturns,
            Duration: PackDuration,
            UpdateDate: FindPackage.UpdatedAt,
            StartTime: new Date(),
            EndTime: Addtime,
            Amount: Amount,
          }
        }
      },
      { new: true }
    );

    const transaction = new TransactionSchema({
      userId: FindEmail._id,
      packageName: FindPackage.PackageName,
      amount: numericAmount,
      email: Email,
    });

    await transaction.save();

    return res.status(200).json({
      status: true,
      transaction
    });

  } catch (error) {
    return res.status(500).json({
      Errormessage: error.message
    });
  }
};

exports.transHistory = async (req, res) => {

  try {

    const FindTrans = await TransactionSchema.find().sort({ _id: -1 });

    if (!FindTrans) {
      return res.status(400).json({
        message: "Transaction Not Found"
      })
    }


    const data = {
      Transaction: FindTrans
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
      errorMessage: error.message
    })
  }

}



exports.TranctionPopulate = async (req, res) => {
  try {

    // const { userId } =req.body
    const populatedTransaction = await TransactionSchema.find()
      .populate("userId")
      .populate("packageId");

    return res.status(201).json({
      message: "Transaction created successfully",
      Transaction: populatedTransaction,
    });
  } catch (error) {
    return res.status(201).json({
      error: error.message,
    });
  }
}


exports.AddFund = async (req, res) => {
  try {

    const { AmountAdd } = req.body;

    const AddFund = parseFloat(AmountAdd)

    const AdminData = await AdminSchema.findOne();

    AdminData.Amount += AddFund

    await AdminData.save()

    const AddFundTransaction = await AddFundSchema({
      Amount: AmountAdd
    })

    await AddFundTransaction.save()

    return res.status(200).json({
      message: "Success",
      AdminData
    })

  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}

exports.AddFundList = async (req, res) => {
  try {

    const FindFundList = await AddFundSchema.find().sort({ _id: -1 })

    if (!FindFundList) {
      return res.status(500).json({
        message: "Fund Not Found"
      })
    }


    const data = {
      Fund: FindFundList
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


exports.packageTrans = async (req, res) => {
  try {

    const { PackageName } = req.body;

    const FindTransaction = await TransactionSchema.find({ packageName: PackageName })

    if (!FindTransaction) {
      return res.status(400).json({
        message: "Transaction Not  Found"
      })
    }



    const data = {
      transaction: FindTransaction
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



exports.SearchTransaction = async (req, res) => {

  try {

    const query = req.query.q

    const FindUser = await TransactionSchema.find({ email: { $regex: query, $options: "i" } }).sort({ _id: -1 })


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
