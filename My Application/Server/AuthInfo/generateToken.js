const jwt = require("jsonwebtoken")
const getToken = (user) =>
    jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "6hr" });

module.exports = getToken
