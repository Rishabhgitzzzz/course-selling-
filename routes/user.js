const { Router } = require("express");
const userRouter = Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { z } = require("zod");
const { UserModel, CourseModel, PurchaseModel } = require("../db");
const { userAuth } = require("../middlewares/user.auth.js");
require('dotenv').config()


userRouter.post("/signup", async (req, res) => {

    const { email, firstname, lastname, password } = req.body;

    const signUpValidation = z.object({
        email: z.string().email().min(7).max(20),
        firstname: z.string().min(3).max(15),
        lastname: z.string().min(3).max(15),
        password: z.string()
    })
    const isValidation = signUpValidation.safeParse(req.body);

    if (!isValidation.success) {
        return res.status(400).json({
            msg: isValidation.error.message,
        })
    }

    const hashedPassword = await bcrypt.hash(password, 5);

    const user = await UserModel.create({
        email,
        firstname,
        lastname,
        password: hashedPassword
    })

    console.log(user)

    res.status(200).json({
        msg: "Signed UP"
    })

})

userRouter.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email });

    console.log(user);


    if (!user) {
        return res.status(400).json({
            msg: "user not found"
        })
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    console.log(isPasswordMatch);

    if (isPasswordMatch) {
        const token = jwt.sign({ id: user._id }, process.env.JWT_USER_SECERET);

        res.json({
            msg: "signed In",
            token,
        })
    } else {
        res.json({
            msg: "Invalid Credentials",
        })
    }
})

userRouter.get("/courses", async (req, res) => {
    const course = await CourseModel.find({});

    if (!course.length) {
        return res.status(404).json({ msg: "No coures found" });
    }

    res.status(200)
        .json(
            {
                course
            }
        );

})

userRouter.post("/purchase", userAuth, async (req, res) => {
    const userId = req.userID;
    const { courseId } = req.body;

    const alreadyPurchased = await PurchaseModel.findOne({ userId, courseId });
    if (alreadyPurchased) {
        return res.status(400).json({ msg: "Course already purchased" });
    }

    const purchase = await PurchaseModel.create({
        userId,
        courseId
    })

    res.status(200)
        .json(
            {
                purchase
            }
        );

})

userRouter.get("/purchase/preview", userAuth, async (req, res) => {
    const userId = req.userID;

    const userPurchases = await PurchaseModel.find({
        userId
    }).populate("courseId");

    const courses = userPurchases.map(el => el.courseId);


    res.status(200)
        .json(
            {
                courses
            }
        );

})

module.exports = { userRouter };

