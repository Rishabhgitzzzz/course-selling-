const jwt = require('jsonwebtoken');
require('dotenv').config()

function userAuth(req, res, next) {

    const token = req.headers.token;

    if (!token) {
        return res.status(403).json({
            msg: "token rewuired"
        })
    }
    try {
        const decodedData = jwt.verify(token, process.env.JWT_USER_SECERET);
        req.userID = decodedData.id;
        next()
    } catch (error) {
        res.json({
            msg: "invalid token"
        })
    }
}

module.exports = { userAuth }