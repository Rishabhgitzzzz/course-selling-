const { Router } = require("express");
const adminRouter = Router();
const { AdminModel, CourseModel } = require("../db.js");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { z } = require("zod");
const { adminAuth } = require("../middlewares/admin.auth.js");
require('dotenv').config()

adminRouter.post("/signup", async (req, res) => {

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

    const admin = await AdminModel.create({
        email,
        firstname,
        lastname,
        password: hashedPassword
    })

    console.log(admin)

    res.status(200).json({
        msg: "Signed UP"
    })
})

adminRouter.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const admin = await AdminModel.findOne({ email });

    if (!admin) {
        return res.status(400).json({
            msg: "admin not found"
        })
    }

    const isPasswordMatch = await bcrypt.compare(password, admin.password);

    if (isPasswordMatch) {
        const token = jwt.sign({ id: admin._id }, process.env.JWT_ADMIN_SECERET);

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

adminRouter.get("/courses", adminAuth, async (req, res) => {

    const creatorId = req.userID;

    const courses = await CourseModel.find({ creatorId });

    if (!courses.length) {
        return res.status(404).json({ msg: "Course not found for this admin" });
    }

    res.json({
        courses
    })
})


adminRouter.post("/create/course", adminAuth, async (req, res) => {
    const creatorId = req.userID;
    const { title, description, price } = req.body

    const course = await CourseModel.create({
        creatorId,
        title,
        description,
        price
    })
    res.json({
        course
    })
    console.log(course);

})

adminRouter.put("/edit/course", adminAuth, async (req, res) => {
    const creatorId = req.userID;
    const { title, description, price, courseId } = req.body

    const updatedCourse = await CourseModel.findOneAndUpdate(
        { _id: courseId, creatorId },
        {
            title,
            description,
            price,
            creatorId
        },
        { new: true }
    )

    if (!updatedCourse) {
        return res.status(404).json({ msg: "Course not found or unauthorized" });
    }

    res.json({
        msg: "course updated",
        updatedCourse
    })

})

adminRouter.delete("/delete/course", adminAuth, async (req, res) => {
    const creatorId = req.userID;
    const { courseId } = req.body

    const deletedCourse = await CourseModel.findOneAndDelete(
        { _id: courseId, creatorId },
    )

    if (!deletedCourse) {
        return res.status(404).json({ msg: "Course not found or unauthorized" });
    }
    res.json({
        msg: "course deleted",
        deletedCourse
    })

})




module.exports = { adminRouter };