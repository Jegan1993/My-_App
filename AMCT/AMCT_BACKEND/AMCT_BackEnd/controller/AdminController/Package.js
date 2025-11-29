const PackageSchema = require("../../model/AdminModel/PackageDetail")
const UserSchema = require('../../model/AdminModel/CreateUser');
const { mongoose } = require("mongoose");
const CryptoJS = require("crypto-js")

exports.PackageAll = async (req, res) => {
  try {

    const FindPackage = await PackageSchema.find().sort({ _id: -1 });


    if (!FindPackage) {
      return res.status(400).json({
        message: "Package Not Found"
      })
    }

    const length = FindPackage.length;

    const data = {
      package: FindPackage,
      length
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
      Errormessage: error.message
    })
  }
}




exports.Package = async (req, res) => {
  try {
    const {
      PackageName,
      RiskScore,
      Description,
      ExpectedReturns,
      PackDuration,
      Amount,
    } = req.body;

    if (
      !PackageName ||
      !RiskScore ||
      !Array.isArray(Description) || Description.length === 0 ||
      !ExpectedReturns ||
      !PackDuration ||
      !Amount
    ) {
      return res.status(400).json({
        ErrorMessage: "All fields are required, including Description array",
      });
    }

    const NewPackage = new PackageSchema({
      PackageName,
      RiskScore,
      Description,
      ExpectedReturns,
      PackDuration,
      Amount,
    });

    await NewPackage.save();

    return res.status(200).json({
      status: true,
      NewPackage,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      ErrorMessage: error.message,
    });
  }
};




// exports.Package = async (req, res) => {
//   try {

//     const { PackageName, RiskScore, Description, ExpectedReturns, PackDuration, Amount } = req.body;

//     if (!PackageName || !RiskScore || !Description || !ExpectedReturns || !PackDuration || !Amount) {

//       return res.status(400).json({
//         ErrorMessage: "Require All Field"
//       })
//     }

//     const NewPackage = await PackageSchema({
//       PackageName,
//       RiskScore,
//       Description,
//       ExpectedReturns,
//       PackDuration,
//       Amount
//     })

//     await NewPackage.save();

//     return res.status(200).json({
//       status:true ,
//       NewPackage
//     })



//   } catch (error) {
//     return res.status(500).json({
//       status : false,
//       ErrorMessage: error.message,
//     });
//   }
// }



exports.PackageDelete = async (req, res) => {
  try {

    const { id } = req.body;

    const FindPackage = await PackageSchema.findByIdAndDelete({ _id: id })

    if (!FindPackage) {
      return res.status(400).json({
        Errormessage: "Package Not Found "
      })
    }

    return res.status(200).json({
      status: true,
      message: "Package Delete Successfully"
    })

  } catch (error) {
    return res.status(500).json({
      Errormessage: error.message
    })
  }
}



exports.PackageEdit = async (req, res) => {
  try {
    // 689b3a00ea91ffe0cc8df089
    const Allacate = [];
    const { id, PackageName, RiskScore, ExpectedReturns, Description, Duration } = req.body

    if (!PackageName || !RiskScore || !ExpectedReturns || !Description || !Duration) {
      return res.status(400).json({
        message: "Require All Field"
      })
    }

    // const convertUTCtoIST = () => {
    //   const now = new Date();
    //   const istOffset = 5.5 * 60 * 60 * 1000;
    //   return new Date(now.getTime() + istOffset);
    // };

    // const CurrentTime = convertUTCtoIST()

    const updatedPackage = await PackageSchema.findByIdAndUpdate(
      new mongoose.Types.ObjectId(id),
      {
        $set: {
          PackageName,
          RiskScore,
          Description,
          ExpectedReturns,
          PackDuration: Duration,
          UpdatedAt: new Date()
        }
      },
      // { new: true }
    );

    const UsersList = await UserSchema.find()

    for (i = 0; i < UsersList.length; i++) {
      const user = UsersList[i];

      user.Allocate.map((users) => {
        if (users.PackageId == id) {

          Allacate.push({
            ...users.toObject(),
            PackageName,
            RiskScore,
            Description,
            ExpectedReturns,
            Duration,
            UpdateDate: new Date(),

          })

        } else {
          Allacate.push(users)
        }
      })
     
      const updatedUser = await UserSchema.findByIdAndUpdate(
        user._id,
        {
          $set: {
            Allocate: Allacate
          }
        },
        { new: true }
      );
    }
    
    return res.status(200).json({
      status: true,
      message: "package updated successfully",
    })

  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}



exports.SearchPackage = async (req, res) => {

  try {

    const query = req.query.q

    const FindUser = await PackageSchema.find({ PackageName: { $regex: query, $options: "i" } }).sort({ _id: -1 })


    const data = {
      message: "true",
      user: FindUser
    }

    const encryptedPassword = CryptoJS.AES.encrypt(

      JSON.stringify(data),
      process.env.CRYPTO_KEY
    ).toString();

    res.status(200).json({
      encryptedPassword
    });

  } catch (error) {

    return res.status(500).json({
      message: error.message
    })

  }
}

exports.PackageRole = async (req, res) => {
  try {

    const { PackageName } = req.body;

    const FindPackage = await PackageSchema.find({ PackageName })

    if (!PackageName || !FindPackage) {
      return res.status(400).json({
        message: "Package Not Found"
      })
    }



    const data = {
      PackAge: FindPackage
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



exports.PackageNameList = async (req, res) => {
  try {

    const FindPackage = await PackageSchema.find().sort({ _id: -1 });

    if (!FindPackage) {
      return res.status(400).json({
        message: "Package Not Found"
      })
    }

    const length = FindPackage.length;



    const data = {
      package: FindPackage,
      length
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
      Errormessage: error.message
    })
  }
}


// exports.FilterTime = async (req, res) => {
//   try {
//     const { startDate, endDate } = req.body
//     let PackageList = [] ;

//     if (!startDate || !endDate) {
//       return res.status(400).json({ message: "Start date and End date are required" });
//     }

//     const startDay = new Date(`${startDate}T00:00:00Z`);
//     const startDayEnd = new Date(`${startDate}T23:59:59Z`);
//     const endDay = new Date(`${endDate}T00:00:00Z`);
//     const endDayEnd = new Date(`${endDate}T23:59:59Z`);

//     const startDatePackages = await PackageSchema.find({
//       timestamp: { $gte: startDay, $lte: startDayEnd }
//     });

//     if(startDatePackages){
//       PackageList.push(startDatePackages)
//     }

//     const endDatePackages = await PackageSchema.find({
//       timestamp: { $gte: endDay, $lte: endDayEnd }
//     });

//     if(endDatePackages){
//       PackageList.push(endDatePackages)
//     }


//     const betweenDatePackages = await PackageSchema.find({
//       timestamp: { $gte: startDay, $lte: endDayEnd }
//     });

//     if(betweenDatePackages){
//       PackageList.push(betweenDatePackages)
//     }

//     res.json({
//       // startDatePackages,
//       // endDatePackages,
//       // betweenDatePackages
//       PackageList : PackageList
//     });
//   } catch (error) {
//     console.error("Error filtering packages:", error);
//     res.status(500).json({ message: "Server Error" });
//   }
// }


exports.FilterTime = async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    let PackageList = [];

    if (!startDate || !endDate) {
      return res.status(400).json({ message: "Start date and End date are required" });
    }

    const startDay = new Date(`${startDate}T00:00:00Z`);
    const startDayEnd = new Date(`${startDate}T23:59:59Z`);
    const endDay = new Date(`${endDate}T00:00:00Z`);
    const endDayEnd = new Date(`${endDate}T23:59:59Z`);

    const startDatePackages = await PackageSchema.find({
      timestamp: { $gte: startDay, $lte: startDayEnd }
    });
    if (startDatePackages.length > 0) {
      // PackageList.push(...startDatePackages);
    }


    const endDatePackages = await PackageSchema.find({
      timestamp: { $gte: endDay, $lte: endDayEnd }
    });
    if (endDatePackages.length > 0) {
      // PackageList.push(...endDatePackages);
    }


    const betweenDatePackages = await PackageSchema.find({
      timestamp: { $gte: startDay, $lte: endDayEnd }
    });
    if (betweenDatePackages.length > 0) {
      PackageList.push(...betweenDatePackages);
    }

    res.json({
      PackageList
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};




