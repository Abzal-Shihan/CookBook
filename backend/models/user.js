const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowerCase:true,
            trim:true
        },
        password:{
            type:String,
            required:true
        },
        role:{
            type:String,
            enum:["user","admin"],
            default:"user"
        },
        favorites: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Recipe"
        }]
    },
    {
        timestamps:true
    }
);

module.exports= mongoose.model("User",userSchema);