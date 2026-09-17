const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


async function userRegisterController(req, res){
    const {email, name, password} = req.body;
    const isExists = await userModel.findOne({
        email:email
    })
    if(isExists){
        return res.status(422).json({
            message : 'user already exists',
            status : 'failed'
        })
    }


    const user = await userModel.create({
        email, name, password
    })

    const token = jwt.sign({userID : user._id}, process.env.JWT_SECRET);
    res.cookie("token", token);

    return res.status(201).json({
        user : {
            _id : user._id,
            email : user.email,
            name : user.name
        },
        token : token
        
    })
}



module.exports = {
    userRegisterController
}