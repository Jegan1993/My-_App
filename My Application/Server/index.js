require("dotenv").config();
const express = require("express")
const app = express();
const bodyParser = require('body-parser')
const cors = require('cors')
const mongoose = require("mongoose")
app.use(bodyParser.urlencoded({ extended: false }))
const path = require("path");
app.use(bodyParser.json())
app.use(cors())
const userRegister = require("./Router/UserRouter")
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
app.use('/upload', express.static(path.join(__dirname, 'upload')));
app.use("/api", userRegister)
app.listen(Port, () => {
    console.log(`server is Running on Port ${Port}`)
})

// app.use('/pdfs', express.static(path.join(__dirname, 'pdfs')));