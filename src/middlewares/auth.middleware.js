const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
    try {
        // 1. Get token from cookie
        let token = req.cookies?.token;

        // 2. If not in cookie, check Authorization header
        if (!token && req.headers.authorization) {
            const authHeader = req.headers.authorization;

            if (authHeader.startsWith("Bearer ")) {
                token = authHeader.split(" ")[1];
            }
        }

        // 3. No token
        if (!token) {
            return res.status(401).json({
                message: "Unauthorized. Please login first."
            });
        }

        // 4. Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        console.log("DECODED TOKEN:", decoded);
        console.log("USER ID:", decoded.id);
        
        // 5. Find user from database
        const user = await userModel.findById(decoded.userId);
        console.log("FOUND USER:", user);
        // 6. User doesn't exist
        if (!user) {
            return res.status(401).json({
                message: "User no longer exists."
            });
        }

        // 7. Attach user to request
        req.user = user;
        console.log("REQ.USER:", req.user);

        // 8. Continue
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};

module.exports = authMiddleware;