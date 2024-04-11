const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require("dotenv").config();

const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
    },
    password:{
        type: String,
        required: true
    },
    subscribe:{
        type:Boolean,
        default: false
    }
});

//Password hashing
userSchema.pre('save', async function(next) {
    if(this.isModified('password')){
        this.password = await bcrypt.hash(this.password, 12)
    }
    next();
}); 

//JWT Token Generation
userSchema.methods.generateAuthToken = async function(){
    try{
        let token = jwt.sign({email:this.email,subscribe:this.subscribe}, process.env.jwt_token);
        return token;
    }
    catch(err){
        console.log(err);
    }

}
const User = mongoose.model('USER', userSchema);

module.exports = User;