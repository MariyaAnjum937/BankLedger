const mongoose = require('mongoose');

async function connectDB(){
    try{
        console.log("connecting to database......");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("database connection established");

    }catch(error){
        console.log("error : ", error);
        process.exit(1);
    }
    
}

module.exports = connectDB;