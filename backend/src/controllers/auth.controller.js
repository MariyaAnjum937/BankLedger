
const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service');
const tokenBlackListModel = require('../models/blackList.model');

const JWT_SECRET = process.env.JWT_SECRET || 'bankledger-dev-secret';

async function userRegisterController(req, res) {
    const { email, name, password } = req.body;

    const isExists = await userModel.findOne({ email });

    if (isExists) {
        return res.status(422).json({
            message: 'user already exists',
            status: 'failed'
        });
    }

    const user = await userModel.create({
        email,
        name,
        password
    });

    // Generate JWT with consistent userId property
    const token = jwt.sign(
        { userId: user._id },
        JWT_SECRET
    );

    res.cookie("token", token);

    await emailService.sendRegistrationEmail(user.email, user.name);

    return res.status(201).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token: token
    });
}


async function userLoginController(req, res) {
    const { email, password } = req.body;

    const userExists = await userModel.findOne({ email }).select("+password");

    if (!userExists) {
        return res.status(401).json({
            message: 'no user found'
        });
    }

    const isMatch = await bcrypt.compare(password, userExists.password);

    if (!isMatch) {
        return res.status(401).json({
            message: 'invalid credentials'
        });
    }

    // Generate JWT with consistent userId property
    const token = jwt.sign(
        { userId: userExists._id },
        JWT_SECRET
    );

    res.cookie("token", token);

    return res.status(200).json({
        message: 'login successful.',
        user: {
            name: userExists.name,
            email: userExists.email
        },
        token: token
    });
}


async function userLogoutController(req, res) {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(200).json({
            message: 'User logged out successfully'
        });
    }

    try {
        await tokenBlackListModel.create({ token });
    } catch (error) {
        if (error?.code !== 11000) {
            console.error('Logout blacklist error:', error);
        }
    }

    res.clearCookie('token');

    return res.status(200).json({
        message: 'User logged out successfully'
    });
}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
}
