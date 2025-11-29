const express = require("express");
const router = express.Router();
const cloudImage = require("../Models/cloudineryImage");
const { storage } = require('../Storage/Storage');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const upload = multer({ storage });
const verifyToken = require("../Auth/VeriftToken")
const user = require("../Models/Register")


router.post('/Image', verifyToken, upload.single('image'), async (req, res) => {
    const getToken = res.locals.id
    const Email = await user.findOne({ _id: getToken._id })
    console.log("emailget", Email.email)
    const result = await cloudinary.uploader.upload(req.file.path);
    const newImage = new cloudImage({
        email: Email.email,
        image: req.file.path,
        public_id: result.public_id,    
        userId: getToken
    });
    console.log("useridImage", newImage);
    newImage.save()
        .then(result => {
            res.status(200).json({ message: "Image uploaded successfully", result });
        })
        .catch(err => {
            res.status(500).json({ message: "Failed to upload image", error: err });
        });
});
router.get("/Image", async (req, res) => {
    try {
        let user = await cloudImage.find();
        res.json(user);
    } catch (err) {
        console.log(err);
    }
});
router.put('/Image/:id', upload.single('image'), async (req, res) => {
    try {
        const Id = req.params.id;
        const updatedData = {};
        if (req.file) {
            updatedData.image = req.file.path;
        }
        const updatedImage = await cloudImage.findByIdAndUpdate(Id, updatedData);

        if (!updatedImage) {
            return res.status(404).json({ message: "Image not found" });
        }
        res.status(200).json({ message: "Image updated successfully", result: updatedImage });
    } catch (error) {
        res.status(500).json({ message: "Failed to update image", error });
    }
});
router.delete('/Image/:id', async (req, res) => {
    try {
        const Id = req.params.id;
        const image = await cloudImage.findById(Id);
        if (!image) {
            return res.status(404).json({ message: "Image not found" });
        }
        await cloudinary.uploader.destroy(image.public_id);
        await cloudImage.findByIdAndDelete(Id);
        res.status(200).json({ message: "Image deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: "Failed to delete image", error });
    }
});
module.exports = router;