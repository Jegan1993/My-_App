// const cron = require("node-cron");
// const userData = require("../../model/AdminModel/Transacion");
// const PackageDetails = require("../../model/AdminModel/PackageDetail");


// function startOneMinutePlanCron() {
//   cron.schedule("* * * * *", async () => {
//     try {

//       const users = await userData.find();

//       for (const user of users) {
//         let modified = false;

//         for (let i = 0; i < (user.Allocate || []).length; i++) {
//           const alloc = user.Allocate[i];
//           const pkg = await PackageDetails.findById(alloc.Package);

//           if (!pkg || !pkg.ExpectedReturns || !pkg.Days) continue;

//           const startDate = new Date(alloc.date);
//           const endDate = new Date(startDate.getTime() + pkg.Days * 24 * 60 * 60 * 1000);

//           const now = new Date();

//           if (now > endDate) {
//             continue;
//           }

//           const alreadyLogged = (alloc.DailyProfits || []).some(p =>
//             new Date(p.date).toISOString().slice(0, 16) === now.toISOString().slice(0, 16)
//           );

//           if (alreadyLogged) continue;

//           const dailyProfit = (
//             (parseFloat(alloc.Amount || 0) * parseFloat(pkg.ExpectedReturns || 0)) /
//             100 /
//             (pkg.Days || 1)
//           );

//           if (!user.Allocate[i].DailyProfits) user.Allocate[i].DailyProfits = [];
//           user.Allocate[i].DailyProfits.push({
//             date: now,
//             profit: dailyProfit,
//           });

//           await PackageDetails.findByIdAndUpdate(
//             alloc.Package,
//             { $inc: { TotalProfit: dailyProfit } }
//           );

//           modified = true;
//         }

//         if (modified) await user.save();
//       }

//     } catch (error) {
//       console.error("❌ Cron error:", error);
//     }
//   });
// }

// module.exports = startOneMinutePlanCron;
















// const userData = require("../../model/AdminModel/Transacion");
// const PackageDetails = require("../../model/AdminModel/PackageDetail");
// const cron = require("node-cron");

function startDailyProfitCron() {
  cron.schedule(" * * * * *", async () => {
    try {

      const users = await userData.find();

      for (const user of users) {
        let modified = false;

        for (let i = 0; i < (user.Allocate || []).length; i++) {
          const alloc = user.Allocate[i];
          const pkg = await PackageDetails.findById(alloc.Package);
          if (!pkg || !pkg.ExpectedReturns || !pkg.Days) continue;

          const startDate = new Date(alloc.date);
          const endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + pkg.Days);

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          if (today > endDate) {
            console.log(`⏸ Skipping allocation ${alloc._id} - plan completed.`);
            continue;
          }

          const alreadyLogged = (alloc.DailyProfits || []).some(p =>
            new Date(p.date).toDateString() === today.toDateString()
          );
          if (alreadyLogged) continue;

          const dailyProfit = (
            (parseFloat(alloc.Amount || 0) * parseFloat(pkg.ExpectedReturns || 0)) /
            100 /
            pkg.Days
          );

          if (!user.Allocate[i].DailyProfits) user.Allocate[i].DailyProfits = [];
          user.Allocate[i].DailyProfits.push({
            date: new Date(),
            profit: dailyProfit,
          });

          await PackageDetails.findByIdAndUpdate(
            alloc.Package,
            { $inc: { TotalProfit: dailyProfit } }
          );

          modified = true;
        }

        if (modified) await user.save();
      }

    } catch (error) {
      console.error(error);
    }
  });
}

// module.exports = startDailyProfitCron;










// const userData = require("../../model/AdminModel/Transacion")
// const cron = require("node-cron");

// const PackageDetails = require("../../model/AdminModel/PackageDetail");
// function startDailyProfitCron() {
//   cron.schedule("* * * * *", async () => {
//     try {
//       console.log("🕐 Running daily profit cron...");

//       const users = await userData.find();

//       for (const user of users) {
//         let modified = false;

//         for (let i = 0; i < (user.Allocate || []).length; i++) {
//           const alloc = user.Allocate[i];
//           console.log('alloc', alloc)
//           const pkg = await PackageDetails.findById(alloc.Package);
//           console.log('pkg', pkg)
//           if (!pkg || !pkg.ExpectedReturns || !pkg.Days) continue;

//           const startDate = new Date(alloc.date);
//           const endDate = new Date(startDate);
//           console.log('endDate', endDate)
//           endDate.setDate(startDate.getDate() + pkg.Days);

//           const today = new Date();
//           today.setHours(0, 0, 0, 0);

//           if (today > endDate) {
//             console.log(`⏸ Skipping allocation ${alloc._id} - completed.`);
//             continue;
//           }

//           const dailyProfit = (
//             (parseFloat(alloc.Amount || 0) * parseFloat(pkg.ExpectedReturns || 0)) /
//             100 /
//             pkg.Days
//           );

//           user.Allocate[i].Profit = (parseFloat(user.Allocate[i].Profit || 0) + dailyProfit);

//           await PackageDetails.findByIdAndUpdate(
//             alloc.Package,
//             { $inc: { TotalProfit: dailyProfit } }
//           );

//           modified = true;
//         }

//         if (modified) {
//           await user.save();
//         }
//       }

//       console.log("✅ Daily profit calculation complete.");
//     } catch (error) {
//       console.error("❌ Error in dailyProfitCron:", error);
//     }
//   });
// }

// module.exports = startDailyProfitCron;




const getUserTotalProfits = async () => {
  try {
    const now = new Date();
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));
    const endOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));

    const allocations = await userData.aggregate([
      { $unwind: "$Allocate" },
      {
        $match: {
          "Allocate.StartTime": { $lte: endOfDay },
          "Allocate.EndTime": { $gte: startOfDay },
        },
      },
      {
        $addFields: {
          totalDays: {
            $max: [
              {
                $ceil: {
                  $divide: [
                    { $subtract: ["$Allocate.EndTime", "$Allocate.StartTime"] },
                    1000 * 60 * 60 * 24,
                  ],
                },
              },
              1,
            ],
          },
        },
      },
      {
        $addFields: {
          dailyProfit: {
            $divide: [
              {
                $multiply: [
                  { $toDouble: "$Allocate.Amount" },
                  { $divide: [{ $toDouble: "$Allocate.ExpectedReturns" }, 100] },
                ],
              },
              "$totalDays",
            ],
          },
        },
      },
      {
        $project: {
          userId: "$_id",
          allocId: "$Allocate._id",
          dailyProfit: 1,
        },
      },
    ]);

    if (!allocations.length) return;

    const bulkOps = allocations.map((a) => ({
      updateOne: {
        filter: {
          _id: a.userId,
          "Allocate._id": a.allocId,
          "Allocate.DailyProfits": {
            $not: { $elemMatch: { date: startOfDay } },
          },
        },
        update: {
          $inc: { "Allocate.$.Profit": a.dailyProfit },
          $push: {
            "Allocate.$.DailyProfits": {
              date: startOfDay,
              profit: a.dailyProfit,
            },
          },
        },
      },
    }));

    if (bulkOps.length) {
      const res = await userData.bulkWrite(bulkOps);
    }
  } catch (err) {
    console.error("Error in daily profit cron:", err.message);
  }
};
