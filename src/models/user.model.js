const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email : {
        type : String,
        required : [true, "email is required"],
        trim : true,
        lowercase : true,
        unique : [true, "email already exists"],
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },

    name : {
        type : String,
        required : [true, "name is required"]
    },

    password : {
        type : String,
        required : [true,  "password is required"],
        minlength : [8, "characters exceeded the maximum range 8"],
        select : false
    },

    systemUser : {
        type : Boolean,
        default : false,
        immutable : true,
        select : false
    }
},
{
    timestamps : true
})

userSchema.pre("save", async function (next){
    if(!this.isModified("password")){
        return;
    }
    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    return;
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password, this.password);
}


const userModel = mongoose.model("user", userSchema);


module.exports = userModel;