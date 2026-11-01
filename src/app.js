const express = require('express');
const userModel = require('./models/user.model');
const cookieParser = require('cookie-parser');


const app = express();

//middleware
app.use(express.json());
app.use(cookieParser());

/**
 * -Use Routes
 */
const authRouter = require('./routes/auth.routes');
const accountRouter = require('./routes/account.routes');
const transactionRouter = require('./routes/transaction.routes');


//apis
app.use('/api/auth', authRouter);
app.use('/api/accounts', accountRouter);
app.use('/api/transactions', transactionRouter);









module.exports = app;