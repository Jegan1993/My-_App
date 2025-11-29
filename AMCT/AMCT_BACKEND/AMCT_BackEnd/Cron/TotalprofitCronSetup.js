const cron = require("node-cron");

const totalProfit = require("../controller/UserController/User")

function OverAllTotalProfitCron() {
  // 1 min
  // cron.schedule("* * * * *", async () => {
  //   totalProfit.getUserTotalProfit()

  //   console.log(" Running daily profit cron...");
  // });


  // one day
  cron.schedule(" 0 0 * * *", async () => {
    await totalProfit.getUserTotalProfit();
  });

}
module.exports = OverAllTotalProfitCron