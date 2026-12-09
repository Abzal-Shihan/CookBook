const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");

const User = require("../models/user");
const router = express.Router();

// register
router.post("/register", async (req,res)=>{
    try{
        const {name,email,password}= req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                message:"All Fields are required"
            });
        }

        if(password.length < 6){
            return res.status(400).json({
                message:"Password Must COntain Atleast 6 Characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });
        if(existingUser){
            return res.status(409).json({
                message:"Email Already Registerd"
            });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        name,
        email,
        password:hashedPassword
    });
    res.status(201).json({

      message: "Registration successful",

      user: {

        id: user._id,

        name: user.name,

        email: user.email,

        role: user.role

      }

    });

  } catch (error) {

    res.status(500).json({

      message: "Registration failed"

    });

  }

});

// LOGIN

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({

      email: email.toLowerCase()

    });

    if (!user) {

      return res.status(401).json({

        message: "Invalid email or password"

      });

    }

    const isMatch = await bcrypt.compare(

      password,

      user.password

    );

    if (!isMatch) {

      return res.status(401).json({

        message: "Invalid email or password"

      });

    }

    const token = jwt.sign(

      {

        id: user._id,

        role: user.role

      },

      process.env.JWT_SECRET,

      {

        expiresIn: "1d"

      }

    );

    res.json({

      message: "Login successful",

      token,

      user: {

        id: user._id,

        name: user.name,

        email: user.email,

        role: user.role

      }

    });

  } catch (error) {

    res.status(500).json({

      message: "Login failed"

    });

  }

});

// GET CURRENT USER

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Unable to fetch current user:", error);
    res.status(500).json({
      message: "Unable to fetch user"
    });
  }
});

module.exports = router;