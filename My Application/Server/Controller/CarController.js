const express = require("express");
const Car = require("../Model/CarModel");
const QRCODE=require("../Model/qrCode")
const User = require("../Model/User");
const QRCode = require('qrcode');
const path = require("path")
const fs = require("fs")
//create function handle
exports.create = async (req, res) => {
    try {
        const getToken = res.locals.id;
        const { ProductName, Brand, Image, Price, } = req.body;
        const imagePath = req.file ? req.file.path : Image;
        const getUser = await User.findById(getToken._id);
        if (!getUser) {
            return res.status(200).json({ status: false, message: "User not found" });
        }
        if (!ProductName) {
            res.status(200).json({ status: false, message: "ProductName is required" });
        }
        if (!Brand) {
            res.status(200).json({ status: false, message: "Brand is required" });
        }
        if (!Price) {
            res.status(200).json({ status: false, message: "Price is required" });
        }
        const newProduct = new Car({
            userId: getToken._id,
            userName: getUser.userName,
            ProductName,
            Brand,
            Image: imagePath,
            Price,
            Date: Date.now()
        });
        console.log("newProduct", newProduct);
        await newProduct.save();
        return res.status(200).json({ status: true, message: "create product successfully ", newProduct })
    } catch (error) {
        res.status(400).json({ message: error });
    }
};
exports.getData = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 3;
        const startIndex = (page - 1) * limit;
        const totalData = await Car.countDocuments();
        const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
        const query = {};
        if (Brand && Brand.trim()) {
            query.Brand = { $regex: new RegExp(Brand, 'i') };
        }
        //price filter function
        if (minPrice || maxPrice) {
            const min = minPrice ? Number(minPrice) : "";
            const max = maxPrice ? Number(maxPrice) : "";
            if (min && max && min > max) {
                return res.status(400).json({ status: false, message: "minPrice greater than maxPrice" });
            }
            if (min && max) {
                query.Price = { $gte: min, $lte: max };
            }
            else if (min) {
                query.Price = { $gte: min };
            }
            else if (max) {
                query.Price = { $lte: max };
            }
        }
        if (startingDate || endingDate) {
            let start = startingDate ? new Date(startingDate.split(" ")) : "";
            let end = endingDate ? new Date(endingDate.split(" ")) : "";
            if (startingDate && isNaN(start.getTime())) {
                return res.status(400).json({ status: false, message: "Invalid startingDate format" });
            }
            if (endingDate && isNaN(end.getTime())) {
                return res.status(400).json({ status: false, message: "Invalid endingDate format" });
            }
            if (start) {
                start.setHours(0, 0, 0, 0);
            }
            if (end) {
                end.setHours(23, 59, 59, 999);
            }
            // Date range filtering
            if (start && end && start > end) {
                return res.status(400).json({ status: false, message: "Starting date cannot be after ending date" });
            }
            if (start && end) {
                query.Date = { $gte: start, $lte: end };
            } else if (start) {
                query.Date = { $gte: start };
            } else if (end) {
                query.Date = { $lte: end };
            }
        }
        // Fetch the car products based on the query 
        const carProduct = await Car.find(query)
        .skip(startIndex)
        .limit(limit)
        .sort({ _id: -1 });
        const totalPages = Math.ceil(totalData / limit);
        return res.status(200).json({
            status: true,
            page,
            limit,
            totalPages,
            carProduct,
            message: "Search successful",
        });
    } catch (error) {
        return res.status(400).json({ status: false, message: "Invalid fields" });
    }
};
exports.searchData = async (req, res) => {
    const search = req.params.key
    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const startIndex = (page - 1) * limit;
    const totalData = await Car.countDocuments();
    try {
        const cars = await Car.find({
            "$or": [
                { ProductName: { $regex: req.params.key, $options: 'i' } },
                { Brand: { $regex: req.params.key, $options: 'i' } },
            ]
        }).skip(startIndex)
        .limit(limit)
        .sort({ _id: -1 });;
        const totalPages = Math.ceil(totalData / limit);
        res.status(200).json({
            status: true, message: 'search product successfully',
            page,
            limit,
            totalPages,
            cars
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
//QR code functions
exports.searchData = async (req, res) => {
    const search = req.params.key;
    let page = parseInt(req.query.page)
    let limit = parseInt(req.query.limit);
    const startIndex = (page - 1) * limit;
    try {
        const totalData = await Car.countDocuments({
            "$or": [
                { ProductName: { $regex: search, $options: 'i' } },
                { Brand: { $regex: search, $options: 'i' } },
            ]
        });
        const cars = await Car.find({
            "$or": [
                { ProductName: { $regex: search, $options: 'i' } },
                { Brand: { $regex: search, $options: 'i' } },
            ]
        })
        .skip(startIndex)
        .limit(limit)
        .sort({ _id: -1 });
        const totalPages = Math.ceil(totalData / limit);
        res.status(200).json({
            status: true,
            message: 'Search product successfully',
            page,
            limit,
            totalPages,
            cars
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// exports.update = async (req, res) => {
//     const { id } = req.params;
//     try {
//         const newImagePath = req.body.image || req.file?.path;
//         const car = await Car.findById(id);
//         if (!car) {
//             return res.status(404).json({ message: "Product not found" });
//         }
//         if (car.Image && newImagePath && car.Image !== newImagePath) {
//             const oldImagePath = car.Image;
//             if (fs.existsSync(oldImagePath)) {
//                 fs.unlinkSync(oldImagePath);
//             }
//         }
//         const updateData = {
//             ProductName: req.body.ProductName,
//             Brand: req.body.Brand,
//             Price: req.body.Price,
//             Image: newImagePath || car.Image
//         };
//         const updatedProduct = await Car.findByIdAndUpdate(
//             { _id: id },
//             updateData,
//             { new: true }
//         );
//         console.log('Updated Product:', updatedProduct);
//         if (!updatedProduct) {
//             return res.status(404).json({ message: "Product not found" });
//         }
//         return res.status(200).json(updatedProduct);
//     } catch (error) {
//         console.error(error);
//         return res.status(400).json({ message: error.message });
//     }
// };

exports.update = async (req, res) => {
    const { id } = req.params;

    try {
        const newImagePath = req.file ? req.file.path : req.body.image; // Multer stores the file in `req.file.path`

        const car = await Car.findById(id);
        if (!car) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Remove old image if a new one is uploaded
        if (car.Image && newImagePath && car.Image !== newImagePath) {
            const oldImagePath = car.Image;
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath); // Delete old image
            }
        }

        const updateData = {
            ProductName: req.body.ProductName,
            Brand: req.body.Brand,
            Price: req.body.Price,
            Image: newImagePath || car.Image // Use new image if uploaded, else keep the old one
        };

        const updatedCar = await Car.findByIdAndUpdate(id, updateData, { new: true });

        if (!updatedCar) {
            return res.status(404).json({ message: "Product not found" });
        }
        return res.status(200).json(updatedCar);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

exports.deleteData = async (req, res) => {
    const _id = req.params._id;
    try {
        const car = await Car.findById(_id);
        if (!car) {
            return res.status(404).json({ status: false, message: "Product not found" });
        }
        if (car.Image) {
            const imagePath = path.join(__dirname, "..", car.Image);
            console.log('imagePath', imagePath)
            fs.unlink(imagePath, (err) => {
                if (err) {
                    console.error("Error deleting image file:", err);
                    return res.status(500).json({ status: false, message: "Failed to delete image" });
                }
                console.log("Image deleted successfully");
            });
        }
        await Car.findByIdAndDelete(_id);
        return res.status(200).json({ status: true, message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        return res.status(400).json({ status: false, message: error.message });
    }
};
exports.getProductId = async (req, res) => {
    const id = req.params.id
    try {
        const user = await Car.findById(id)
        return res.status(200).json({ status: true, editData: user })
    } catch (error) {
        res.status(400).json({ status: false, message: error })
    }
}
// QR CODE HANDLE FUNCTION

    
















// exports.getData = async (req, res) => {
//     try {
    //         const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
    //         const query = {};
    
    //         // Validate input
    //         if (Brand === "" && minPrice === "" && maxPrice === "" && startingDate === "" && endingDate === "") {
        //             return res.status(200).json({ status: false, message: "Invalid fields" });
        //         }
        
        //         // Build the query object based on provided parameters
        //         if (Brand) {
            //             query.Brand = { $regex: new RegExp(Brand, 'i') }; // Case-insensitive search for Brand
            //         }
            
            //         if (minPrice !== '' && !isNaN(minPrice)) {
                //             // Ensure that minPrice is a valid number and check if it is greater than maxPrice
                //             if (Number(minPrice) < 0) {
                    //                 return res.status(200).json({ status: false, message: "minPrice cannot be negative" });
                    //             }
                    //             query.Price = { $gte: Number(minPrice) }; // Only filter prices greater than or equal to minPrice
                    //         }
                    
                    //         if (maxPrice !== '' && !isNaN(maxPrice)) {
                        //             // Ensure that maxPrice is a valid number
                        //             if (Number(maxPrice) < 0) {
                            //                 return res.status(200).json({ status: false, message: "maxPrice cannot be negative" });
                            //             }
                            //             // Add maxPrice filter
                            //             query.Price = query.Price || {}; // Initialize if not present
                            //             query.Price.$lte = Number(maxPrice);
                            //         }
                            
                            //         if (startingDate && endingDate) {
                                //             // Ensure the date format is correct
                                //             query.Date = {
                                    //                 $gte: new Date(startingDate),
                                    //                 $lte: new Date(endingDate),
                                    //             };
                                    //         }
                                    
                                    //         // Fetch data from the database
                                    //         const getData = await Car.find(query);
                                    //         if (getData.length === 0) {
//             return res.status(200).json({ status: false, message: "No data found" });
//         }
//         return res.status(200).json({ status: true, message: "Search successful", getData });
//     } catch (error) {
    //         return res.status(400).json({ status: false, message: "Invalid fields" });
    //     }
    // };
    
    //get all data with pagination
    // exports.pagination = async (req, res) => {
        //     try {
            //         const page = parseInt(req.query.page);
            //         const limit = parseInt(req.query.limit);
            //         const startIndex = (page - 1) * limit;
            //         const totalData = await Car.countDocuments();
            //         const carProduct = await Car.find()
            //             .skip(startIndex)
            //             .limit(limit)
            //             .sort({ _id: -1 });
            //         // console.log('carProduct', carProduct)
            //         return res.json({
                //             page,
                //             limit,
                //             totalData,
                //             pages: Math.ceil(totalData / limit),
                //             carProduct
                //         });
                //     } catch (error) {
                    //         return res.status(400).json({ message: error.message });
                    //     }
                    // };
                    
                    // exports.getData = async (req, res) => {
                        //     try {
                            //         const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
                            //         const query = {};
                            
                            //         if (Brand !== "") {
                                //             query.Brand = { $regex: new RegExp(Brand, 'i') };
                                //             console.log('Brand', Brand) 
                                //             res.status(200).json({ status: false, message: "search product successfully"})
                                
                                //         }
                                //         if (minPrice && maxPrice) {
                                    //             query.Price = { $gte: parseInt(minPrice), $lte: parseInt(maxPrice) };
                                    //         }
                                    //         if (startingDate && endingDate) {
                                        //             query.Date = {
                                            //                 $gte: new Date(startingDate),
                                            //                 $lte: new Date(endingDate),
                                            //             };
                                            //         }
                                            //         const getData = await Car.find(query);
                                            //         console.log('getdata', getData)
                                            //         return res.status(200).json({ status: true, message: "search product successfully", data: getData })
                                            //     } catch (error) {
                                                //         console.error('Error:', error);
                                                //         return res.status(400).json({ status: false, message: "Invalid fields" });
                                                //     }
                                                // };
                                                // exports.getData = async (req, res) => {
                                                    //     try {
                                                        //         const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
                                                        //         const query = {};
                                                        //         console.log("Brand", Brand);
                                                        //         console.log("minPrice", minPrice);
                                                        //         console.log("maxPrice", maxPrice);
                                                        //         console.log("startingDate", startingDate);
                                                        //         console.log("endingDate", endingDate);
                                                        //         if (Brand === "" && minPrice === "" && maxPrice === "" && startingDate === "" && endingDate === "") {
                                                            

                                                        //             return res.status(200).json({ status: false, message: "Invalid fields" })
                                                        //         }
                                                        //         if (Brand) {
                                                            //             query.Brand = { $regex: new RegExp(Brand, 'i') };
                                                            
                                                            //             // return res.status(200).json({ status: false, message: "Brand is required" })
                                                            //         }
                                                            //         console.log("minPrice", minPrice, typeof minPrice);
                                                            //         console.log("maxPrice", maxPrice, typeof maxPrice);
                                                            //         if (minPrice !== '' && maxPrice !== '') {
//             if (Number(minPrice) > Number(maxPrice)) {
    //                 return res.status(200).json({ status: false, message: "minPrice limit is graterthen" })
    //             }
    //             query.Price = { $gte: Number(minPrice), $lte: Number(maxPrice) };
    //             // res.status(200).json({ status: false, message: "brand is required" })
    //         }
    
    //         if (startingDate && endingDate) {
        //             query.Date = {
            //                 $gte: new Date(startingDate),
            //                 $lte: new Date(endingDate),
            //             };
            //             // res.status(200).json({ status: false, message: "brand is required" })
            //         }
            //         console.log("query", query);
            //         const getData = await Car.find(query);
            //         // console.log('getdata', getData)
            //         return res.status(200).json({ status: true, message: "search product successfully", getData })
            //     } catch (error) {
                //         return res.status(400).json({ status: false, message: "Invalid fields" });
                //     }
                // };
                
                // exports.getData = async (req, res) => {
                    //     try {
                        //         const page = parseInt(req.query.page);
                        //         const limit = parseInt(req.query.limit);
                        //         const startIndex = (page - 1) * limit;
                        //         const totalData = await Car.countDocuments();
//         // const carProduct = await Car.find()
//         //     .skip(startIndex)
//         //     .limit(limit)
//         //     .sort({ _id: -1 });
//         const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
//         const query = {};
//         // console.log("Brand", Brand);
//         // console.log("minPrice", minPrice);
//         // console.log("maxPrice", maxPrice);
//         // console.log("startingDate", startingDate);
//         // console.log("endingDate", endingDate);

//         // Validate input
//         if (Brand === "" && minPrice === "" && maxPrice === "" && startingDate === "" && endingDate === "") {
    //             return res.status(200).json({ status: false, message: "No Data Found" });
    //         }
    //         if (Brand) {
        //             query.Brand = { $regex: new RegExp(Brand, 'i') };
        //         }
        //         if (minPrice !== '' && maxPrice !== '') {
            //             if (Number(minPrice) > Number(maxPrice)) {
                //                 return res.status(200).json({ status: false, message: "minPrice limit is greater than maxPrice" });
                //             }
                //             query.Price = { $gte: Number(minPrice), $lte: Number(maxPrice) };
                //             return res.status(200).json({ status: true, message: 'filter Price successfully' })
                //         }
                //         if (startingDate !== "" && endingDate !== "") {
                    //             if (startingDate > endingDate) {
                        //                 return res.status(200).json({ status: true, message: "startingdate Limits is greater then endDate" })
                        //             }
                        //             query.Date = {
                            //                 $gte: new Date(startingDate),
                            //                 $lte: new Date(endingDate),
                            //             };
                            //         }
                            //         // console.log("query", query);
                            //         // Fetch data from the database
                            //         const getData = await Car.find(query)
                            //             .skip(startIndex)
                            //             .limit(limit)
                            //             .sort({ _id: -1 });
                            //         if (getData.length === 0) {
                                //             return res.status(200).json({ status: false, message: "No data found " });
                                //         }
                                //         return res.status(200).json({
                                    //             status: true, message: "Search successful", page,
                                    //             limit,
                                    //             totalData,
                                    //             pages: Math.ceil(totalData / limit),
                                    //             carProduct, getData
                                    //         });
                                    //     } catch (error) {
                                        //         return res.status(400).json({ status: false, message: "Invalid fields" });
                                        //     }
                                        // };
                                        
                                        
                                        // exports.getData = async (req, res) => {
                                            //     try {
//         // Perform the aggregation
//         const result = await Car.aggregate([
    //             {
        //                 $group: {
            //                     _id: "$ProductName",
            //                     // You can add other aggregation fields here as needed
            //                     totalCars: { $sum: 1 },  // Count the number of cars in each group
            //                     totalPrice: { $sum: "$Price" },  // Total price of cars in each group
            //                     minPrice: { $min: "$Price" }, 
            //                    // Minimum price in each group
            //                     maxPrice: { $max: "$Price" },  // Maximum price in each group
            //                     avgPrice: { $avg: "$Price" },  // Average price in each group
            //                     allPrices: { $push: "$Price" }  // Collect all prices in an array
            
            //                 }
            //             },
            //             {
                //                 $out: "aggregatedCarData"  // Write the results to a collection called "aggregatedCarData"
                //             }
                //         ]);
                //         //console.log('aggregatedCarData', aggregatedCarData)
                //         console.log('result', result)
                //         return res.status(200).json({ message: "Data aggregated and saved successfully!", result });
                
                //     } catch (err) {
                    //         console.error("Error during aggregation:", err);
                    //         return res.status(500).json({ message: "Error while processing the data.", error: err });
                    //     }
                    // }
                    // pagination and filter query handle function
                    // exports.getData = async (req, res) => {
                    //     try {
                    //         const page = parseInt(req.query.page);
                    //         const limit = parseInt(req.query.limit);
                    //         const startIndex = (page - 1) * limit;
                    //         const totalData = await Car.countDocuments();
                    //         const { Brand, minPrice, maxPrice, startingDate, endingDate } = req.query;
                    //         const query = {};
                    //         if (Brand && Brand.trim()) {
                    //             query.Brand = { $regex: new RegExp(Brand, 'i') };
                    //         }
                    //         if (minPrice || maxPrice) {
                    //             const min = minPrice ? Number(minPrice) : "";
                    //             const max = maxPrice ? Number(maxPrice) : "";
                    //             if (min && max && min > max) {
                    //                 return res.status(400).json({ status: false, message: "minPrice  greater than maxPrice" });
                    //             }
                    //             if (min !== "" && max !== "") {
                    //                 query.Price = { $gte: min, $lte: max };
                    //             }
                    //             else if (min !== "") {
                    //                 query.Price = { $gte: min };
                    //             }
                    //             else if (max !== "") {
                    //                 query.Price = { $lte: max };
                    //             }
                    //         }
                    //         if (startingDate && endingDate) {
                    //             const start = new Date(startingDate);
                    //             const end = new Date(endingDate);
                    //             if (start && end && start > end) {
                    //                 return res.status(400).json({ status: false, message: "startingDate greater than endDate" });
                    //             }
                    //             if (start !== "" && end !== "") {
                    //                 query.Price = { $gte: start, $lte: end };
                    //             } else if (start !== "") {
                    //                 query.Price = { $gte: start };
                    //             } else if (end !== "") {
                    //                 query.Price = { $lte: end };
                    //             }
                    //         }
                    //         const carProduct = await Car.find(query)
                    //             .skip(startIndex)
                    //             .limit(limit)
                    //             .sort({ _id: -1 });
                    
                    //         const totalPages = Math.ceil(totalData / limit);
                    
                    //         return res.status(200).json({
                    //             status: true,
                    //             page,
                    //             limit,
                    //             totalData,
                    //             totalPages,
                    //             carProduct,
                    //             message: "Search successful",
                    //         });
                    
                    //     } catch (error) {
                    //         return res.status(400).json({ status: false, message: "Invalid fields" });
                    //     }
                    // };