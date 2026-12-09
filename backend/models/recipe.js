const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        }
    },
    {
        timestamps: true
    }
);

const recipeSchema = new mongoose.Schema(
    {
        title:{
            type:String,
            required:true,
            trim: true
        },
        description:{
            type:String,
            required:true
        },
        category:{
            type:String,
            enum:["Breakfast","Lunch","Dinner","Dessert","Snack"],
            required:true
        },
        cookingTime:{
            type:Number,
            required:true,
            min:1
        },
        servings:{
            type:Number,
            required: true,
            min:1
        },
        ingredients:{
            type:[String],
            default: undefined
        },
        instructions:{
            type:[String],
            default: undefined
        },
        ingrediants:{
            type:[String]
        },
        instruction:{
            type:[String]
        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        images:{
            type:[String],
            default:[]
        },
        video:{
            type:String,
            default:null
        },
        reviews:{
            type:[reviewSchema],
            default:[]
        }
    },
    {
        timestamps:true
    }
);
module.exports = mongoose.model("Recipe", recipeSchema);