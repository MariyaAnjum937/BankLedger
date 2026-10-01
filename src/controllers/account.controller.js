const accountModel = require('../models/account.model');

async function createAccountController(req, res){
    const user = req.user;

    const account = await accountModel.create({
        user : user.__id
    })

    res.status(201).json({
        account
    })
}


module.exports = {
    createAccountController
}


