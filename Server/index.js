require("dotenv").config();
const express = require("express")
const app = express();
const bodyParser = require('body-parser')
const cors = require('cors')
const mongoose = require("mongoose")
app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.json())
app.use(cors())
const dburl = process.env.DBURL;
const con = mongoose.connect(dburl)
{
    try {
        console.log("mongodb connected")
    }
    catch {
        console.log("connection nerror")
    }
}
const Port = process.env.PORT
const registerRouter = require("./Router/Register")
app.use("/api", registerRouter)
const imageRouter = require("./Router/imageRouter")
app.use("/api/v1", imageRouter)

const cloudinartImage = require("./Router/cloudineryImage")
app.use("/api", cloudinartImage)
app.get("/api/get", (req, res) => {
    res.send("welcome")
})
app.listen(Port, () => {
    console.log(`server is Running on Port ${Port}`)
})