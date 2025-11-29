const jwt = require("jsonwebtoken");
const Login = require("../Model/User");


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
        const user = await Login.findOne({ _id: decode.id });
        console.log(user)

        res.locals.id = user._id

        if (!user) {
            return res.status(400).json({ message: "user not found" });
        }

        next();
    });
};
module.exports = verifyToken;