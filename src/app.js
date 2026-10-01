const express = require('express');
const userModel = require('./models/user.model');
const authRouter = require('./routes/auth.routes');
const accountRouter = require('../src/routes/account.routes');
const cookieParser = require('cookie-parser');


const app = express();

//middleware
app.use(express.json());
app.use(cookieParser());


//apis
app.use('/api/auth', authRouter);
app.use('/api/accounts', accountRouter);









module.exports = app;