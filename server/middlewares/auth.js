import jwt from 'jsonwebtoken'
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    let token = req.headers.authorization;

    try {
        if (!token) {
            return res.status(401).json({ message: "not authorized, no token" });
        }

        if (token && token.startsWith('Bearer ')) {
            token = token.split(' ')[1];
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const userID = decoded.id;

        const user = await User.findById(userID)

        if(!user){
            return res.json({ success: false, message: "Not authorized, user not found" });
        }

        req.user = user;
        next()
    } catch (error) {
      res.status(401).json({message: "not authorized, token failed"})
    }
}