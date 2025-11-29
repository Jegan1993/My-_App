require("dotenv").config();
const express = require("express")
const cors = require("cors")
const DB_Connect = require("./DB_Connection/DB_connection");
const AdminRouter = require("./Router/AdminRouter/AdminUser")
const UserRouter = require("./Router/UserRouter/user")

const startDailyProfitCron = require("./Cron/TotalprofitCronSetup");
const app = express()
app.use(cors())
app.use(express.json())
require("dotenv").config()

app.use("/admin", AdminRouter)
app.use("/user", UserRouter)


startDailyProfitCron();

const PORT = process.env.PORT
DB_Connect()

app.listen(PORT, () => {
  console.log(`Server Is Running on ${PORT} `)
})