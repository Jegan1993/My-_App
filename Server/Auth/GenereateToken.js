const jwt = require("jsonwebtoken");

const generateToken = (user) =>
  jwt.sign({ id: user.id }, process.env.SECRET_KEY,{expiresIn:"40m"});

module.exports = generateToken;