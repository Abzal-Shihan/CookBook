const express = require("express");
const User = require("../models/user");
const Recipe = require("../models/recipe");
const authMiddleware = require("../middleware/authMiddleware");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const router = express.Router();
const uploadsDirectory = path.join(__dirname, "..", "public", "uploads");

fs.mkdirSync(uploadsDirectory, { recursive: true });

const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};
const videoExtensions = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov"
};

const mediaUpload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename(req, file, callback) {
      const extension = imageExtensions[file.mimetype] || videoExtensions[file.mimetype];
      callback(null, `${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`);
    }
  }),
  fileFilter(req, file, callback) {
    const allowedTypes = file.fieldname === "images" ? imageExtensions : videoExtensions;
    if (!allowedTypes[file.mimetype]) {
      return callback(new Error("Choose JPEG, PNG, or WebP images and MP4, WebM, or MOV videos."));
    }
    callback(null, true);
  },
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 3
  }
});

function handleMediaUpload(req, res, next) {
  mediaUpload.fields([
    { name: "images", maxCount: 2 },
    { name: "video", maxCount: 1 }
  ])(req, res, (error) => {
    if (error) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Each uploaded file must be 50 MB or smaller."
        : error.message;
      return res.status(400).json({ message });
    }
    next();
  });
}

function getUploadedFiles(req) {
  return Object.values(req.files || {}).flat();
}

async function removeUploadedFiles(files) {
  await Promise.all(files.map(async (file) => {
    try {
      await fs.promises.unlink(file.path);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Unable to remove uploaded file:", error);
      }
    }
  }));
}

async function removeSavedMedia(mediaUrls) {
  const files = mediaUrls
    .filter(Boolean)
    .map((mediaUrl) => ({
      path: path.join(uploadsDirectory, path.basename(mediaUrl))
    }));
  await removeUploadedFiles(files);
}

async function hasValidFileSignature(file) {
  const handle = await fs.promises.open(file.path, "r");
  const header = Buffer.alloc(12);

  try {
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    if (file.mimetype === "image/jpeg") {
      return bytesRead >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    }
    if (file.mimetype === "image/png") {
      return header.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (file.mimetype === "image/webp") {
      return header.toString("ascii", 0, 4) === "RIFF"
        && header.toString("ascii", 8, 12) === "WEBP";
    }
    if (file.mimetype === "video/mp4" || file.mimetype === "video/quicktime") {
      return header.toString("ascii", 4, 8) === "ftyp";
    }
    if (file.mimetype === "video/webm") {
      return header[0] === 0x1a && header[1] === 0x45
        && header[2] === 0xdf && header[3] === 0xa3;
    }
    return false;
  } finally {
    await handle.close();
  }
}

async function uploadedFilesAreValid(files) {
  for (const file of files) {
    if (!(await hasValidFileSignature(file))) {
      await removeUploadedFiles(files);
      return false;
    }
  }
  return true;
}

function parseList(value) {
  if (Array.isArray(value)) {
    return value
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  } catch {
    return value.split("\n").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

async function requireRecipeOwner(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    if (recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only the recipe creator can add media" });
    }
    req.recipe = recipe;
    next();
  } catch (error) {
    res.status(400).json({ message: "Unable to load recipe" });
  }
}


// GET ALL RECIPES
router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .populate("createdBy", "name")
      .populate("reviews.user", "name");

    res.json(recipes);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recipes"
    });
  }
});

router.get("/my-recipes", authMiddleware, async (req, res) => {
  try {
    const recipes = await Recipe.find({
      createdBy: req.user.id
    })
      .populate("createdBy", "name")
      .populate("reviews.user", "name");

    res.status(200).json(recipes);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch your recipes"
    });
  }
});


// GET FAVOURITE RECIPES

router.get("/favorites", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "favorites",
        populate: {
          path: "createdBy",
          select: "name"
        }
      });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json(user.favorites);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch favourites"
    });
  }
});

// ADD RECIPE TO FAVOURITES

router.post("/favorites/:id", authMiddleware, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found"
      });
    }

    await User.findByIdAndUpdate(
      req.user.id,
      {
        $addToSet: {
          favorites: recipe._id
        }
      }
    );

    res.status(200).json({
      message: "Recipe added to favourites"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to add favourite"
    });
  }
});

// REMOVE RECIPE FROM FAVOURITES

router.delete("/favorites/:id", authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndUpdate(
      req.user.id,
      {
        $pull: {
          favorites: req.params.id
        }
      }
    );

    res.status(200).json({
      message: "Recipe removed from favourites"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to remove favourite"
    });
  }
});

// ADD OR UPDATE A REVIEW
router.post("/:id/reviews", authMiddleware, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    if (recipe.createdBy.toString() === req.user.id) {
      return res.status(403).json({ message: "You cannot review your own recipe" });
    }

    const rating = Number(req.body.rating);
    const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment || comment.length > 1000) {
      return res.status(400).json({
        message: "Choose a rating from 1 to 5 and write a review under 1,000 characters."
      });
    }

    const existingReview = recipe.reviews.find(
      (review) => review.user.toString() === req.user.id
    );
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.comment = comment;
    } else {
      recipe.reviews.push({
        user: req.user.id,
        rating,
        comment
      });
    }

    await recipe.save();
    await recipe.populate("reviews.user", "name");
    res.status(existingReview ? 200 : 201).json({
      message: existingReview ? "Review updated" : "Review added",
      reviews: recipe.reviews
    });
  } catch (error) {
    res.status(400).json({ message: "Unable to save review" });
  }
});

// ADD MEDIA TO AN EXISTING RECIPE
router.post("/:id/media", authMiddleware, requireRecipeOwner, handleMediaUpload, async (req, res) => {
  const files = getUploadedFiles(req);
  const newImages = req.files?.images || [];
  const newVideo = req.files?.video || [];

  if (req.recipe.images.length + newImages.length > 2) {
    await removeUploadedFiles(files);
    return res.status(400).json({ message: "A recipe can have up to 2 images." });
  }
  if (req.recipe.video && newVideo.length) {
    await removeUploadedFiles(files);
    return res.status(400).json({ message: "A recipe can have only 1 video." });
  }
  if (!(await uploadedFilesAreValid(files))) {
    return res.status(400).json({ message: "One or more files are not valid images or videos." });
  }

  req.recipe.images.push(...newImages.map((file) => `/uploads/${file.filename}`));
  if (newVideo.length) {
    req.recipe.video = `/uploads/${newVideo[0].filename}`;
  }

  try {
    await req.recipe.save();
    await req.recipe.populate([
      { path: "createdBy", select: "name" },
      { path: "reviews.user", select: "name" }
    ]);
    res.json({
      message: "Recipe media added",
      recipe: req.recipe
    });
  } catch (error) {
    await removeUploadedFiles(files);
    res.status(400).json({ message: "Unable to save recipe media" });
  }
});

// GET SINGLE RECIPE
router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate("createdBy", "name")
      .populate("reviews.user", "name");

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found"
      });
    }

    res.json(recipe);

  } catch (error) {
    res.status(400).json({
      message: "Invalid recipe ID"
    });
  }
});


// CREATE RECIPE
router.post("/", authMiddleware, handleMediaUpload, async (req, res) => {
  const files = getUploadedFiles(req);

  if (!(await uploadedFilesAreValid(files))) {
    return res.status(400).json({ message: "One or more files are not valid images or videos." });
  }

  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  const ingredients = parseList(req.body.ingredients || req.body.ingrediants);
  const instructions = parseList(req.body.instructions || req.body.instruction);

  if (!title || !description || !ingredients.length || !instructions.length) {
    await removeUploadedFiles(files);
    return res.status(400).json({ message: "Complete the recipe details, ingredients, and instructions." });
  }

  try {
    const recipe = await Recipe.create({
      title,
      description,
      category: req.body.category,
      cookingTime: req.body.cookingTime,
      servings: req.body.servings,
      ingredients,
      instructions,
      images: (req.files?.images || []).map((file) => `/uploads/${file.filename}`),
      video: req.files?.video?.[0] ? `/uploads/${req.files.video[0].filename}` : null,
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Recipe created successfully",
      recipe
    });

  } catch (error) {
    await removeUploadedFiles(files);
    res.status(400).json({
      message: "Failed to create recipe"
    });
  }
});


// UPDATE RECIPE
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found"
      });
    }

    if (recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You cannot edit this recipe"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "cookingTime",
      "servings",
      "ingredients",
      "instructions"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        recipe[field] = req.body[field];
      }
    });

    await recipe.save();

    res.json({
      message: "Recipe updated successfully",
      recipe
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to update recipe"
    });
  }
});


// DELETE RECIPE
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found"
      });
    }

    if (recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You cannot delete this recipe"
      });
    }

    await recipe.deleteOne();
    await removeSavedMedia([...recipe.images, recipe.video]);

    res.json({
      message: "Recipe deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to delete recipe"
    });
  }
});





module.exports = router;