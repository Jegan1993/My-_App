const express = require("express");
const Image = require("../Model/ImageSchema");
const multer = require("multer");
const fs = require("fs");
const user = require("../Model/User");
const path = require("path");
const mongoose = require("mongoose")
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "upload");
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname + "-" + Date.now() + path.extname(file.originalname));
    },
});
const upload = multer({ storage: storage });
exports.createImage = async (req, res) => {

    upload.single("image")(req, res, async (err) => {
        const imagePath = req.file.path;
        if (err) {

            return res.status(400).send("Error");
        }
        const getToken = res.locals.id;
        const getUser = await user.findById(getToken._id);
        if (!getUser) {
            return res.status(404).json({ message: "User not found" });
        }
        const saveImage = new Image({
            userId: getToken._id,
            userName: getUser.userName,
            image: imagePath
        });
        saveImage.save()
            .then(() => {
                res.send("Imaghe saved");
            })
            .catch((error) => {
                console.error("Database save error:", error);
                res.status(500).send("Error saving image");
            });
    });
};
exports.updateImage = async (req, res) => {
    const { id } = req.params;

    const imagePath = req.file.path;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid image ID format" });
    }

    try {

        console.log("Image ID:", id);
        console.log("Uploaded file:", req.file);

        // Attempt to update the image
        const updated = await Image.findOneAndUpdate(
            { _id: id },
            {
                image: imagePath
            },

        );

        // Check if image is found and updated
        if (!updated) {
            return res.status(404).json({ message: "Image not found" });
        }

        // Return updated image
        res.status(200).json(updated);
    } catch (error) {
        console.error("Error updating image:", error);
        res.status(400).json({ message: error.message });
    }
};

exports.deleteImage = async (req, res) => {
    const _id = req.params._id;
    try {
        await Image.findByIdAndDelete({
            _id: _id,
        });
        res.status(201).json({ _id: _id, message: "Image deleted Successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}
exports.getImage = async (req, res) => {
    const allData = await Image.find();
    res.status(200).json(allData);
};
exports.getImageId = async (req, res) => {
    const { id } = req.params;
    try {
        const allUser = await Image.findOne({ _id: id });
        console.log('allUser', allUser);
        res.status(200).json(allUser);
    } catch (error) {
        res.status(500).json({ message: "Error fetching user", error: error.message });
    }
}


exports.postUserImage = async (req, res) => {
    try {
        const userId = req.params.userId;
        const userImage = await Image.findOne({ userId: userId });
        const imagePath = req.file.path;
        const imageResult = await Image.findOneAndUpdate(
            { userId: userId },
            { $set: { image: imagePath } }
        );
        console.log('Image updated successfully');
        res.status(200).json({ imageResult });
    } catch (error) {
        res.status(500).json({ message: "Error fetching user image", error: error.message });
    }
};


// exports.getProfileImage = async (req, res) => {
//     try {
//         const userId = req.params.userId;
//         const userImage = await Image.findOne({ userId: userId }, { userName: userName });
//         if (!userImage || !userImage.image) {
//             return res.status(404).json({ message: "User image not found" });
//         }
//         res.status(200).json({ image: userImage.image,});
//     } catch (error) {
//         res.status(500).json({ message: "Error fetching user image", error: error.message });
//     }
// };


// exports.getProfileImage = async (req, res) => {
//     try {
//         const userId = req.params.userId;
//         const userImage = await Image.findOne({ userId: userId }, { image: 1, userName: 1 });

//         if (!userImage || !userImage.image) {
//             return res.status(404).json({ message: "User image not found" });
//         }

//         res.status(200).json({ image: userImage.image, userName: userImage.userName });
//     } catch (error) {
//         res.status(500).json({ message: "Error fetching user image", error: error.message });
//     }
// };
