const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/user");
const Recipe = require("../models/recipe");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Every admin route requires authentication and admin role
router.use(authMiddleware, adminMiddleware);


// GET ALL USERS
router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch users"
    });
  }
});


// DELETE USER
router.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    // Admin cannot delete their own account
    if (id === req.user.id) {
      return res.status(400).json({
        message: "You cannot delete your own admin account"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Do not allow deleting another admin
    if (user.role === "admin") {
      return res.status(403).json({
        message: "Cannot delete an admin account"
      });
    }

    // Find recipes created by this user
    const recipes = await Recipe.find({
      createdBy: user._id
    }).select("_id");

    const recipeIds = recipes.map(recipe => recipe._id);

    // Delete the user's recipes
    await Recipe.deleteMany({
      createdBy: user._id
    });

    // Remove those recipes from other users' favorites
    if (recipeIds.length > 0) {
      await User.updateMany(
        { favorites: { $in: recipeIds } },
        {
          $pull: {
            favorites: { $in: recipeIds }
          }
        }
      );
    }

    // Delete the user
    await User.findByIdAndDelete(id);

    res.status(200).json({
      message: "User and their recipes deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete user"
    });
  }
});


// GET ALL RECIPES
router.get("/recipes", async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch recipes"
    });
  }
});


// DELETE ANY RECIPE
router.delete("/recipes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid recipe ID"
      });
    }

    const recipe = await Recipe.findById(id);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found"
      });
    }

    await Recipe.findByIdAndDelete(id);

    // Remove the recipe from all users' favorites
    await User.updateMany(
      { favorites: recipe._id },
      {
        $pull: {
          favorites: recipe._id
        }
      }
    );

    res.status(200).json({
      message: "Recipe deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete recipe"
    });
  }
});

module.exports = router;