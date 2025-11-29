// models/QRCODE.js
const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
    qrCodeDataUrl: { type: String, unique: true }, 
    data: { type: mongoose.Schema.Types.Mixed } 
}, { collection: 'QRCODE' }); 

const QRCODE = mongoose.model('QRCODE', qrCodeSchema); 

module.exports = QRCODE;
