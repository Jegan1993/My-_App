const express = require("express")
const image = require("../Models/image")
const router = express.Router();
const multer = require("multer");
const fs = require("fs");


const Storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "upload");
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    },
});
const upload = multer({ storage: Storage });
router.post("/image", upload.single("testImage"), (req, res) => {
    const saveImage = new image({
        image: {
            data: fs.readFileSync("upload/" + req.file.filename),
            contentType: "image/png",
        },
    });
    saveImage.save()
        .then((res) => {
            console.log("image save");
        })
        .catch((error) => {
            console.log(error);
        });
    res.send("image is saved");
});

router.get("/image", async (req, res) => {
    const allData = await image.find();
    res.status(200).json(allData);
});
module.exports = router;