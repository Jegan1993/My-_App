const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    secret: {
        type: String,
        required: false, 
        default: null,  
    },
    authIsSet: {
        type: Boolean,
        default: false,
    },
});

const Token = mongoose.model('Token', tokenSchema);
module.exports = Token;
