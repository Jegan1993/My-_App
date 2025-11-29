const jwt = require("jsonwebtoken");
const User = require("../model/AdminModel/adminuser");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ message: "missing token" });
  }
  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.SECRET_KEY, async (error, decode) => {
    if (error) {
      return res.status(400).json({ message: "Invalid Tokens" });
    }
    const user = await User.findOne({ _id: decode.id });

    res.locals.id = user._id

    if (!user) {
      return res.status(400).json({ message: "user not found" });
    }
    req.user = user;
    next();
  });
};
module.exports = verifyToken;