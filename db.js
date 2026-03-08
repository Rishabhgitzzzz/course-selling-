const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = Schema.Types.ObjectId;

const userSchema = new Schema({
    email: {
        type: String,
        unique: true
    },
    firstname: String,
    lastname: String,
    password: String,
})


const adminSchema = new Schema({
    email: {
        type: String,
        unique: true
    },
    firstname: String,
    lastname: String,
    password: String,
})


const courseSchema = new Schema({
    creatorId: {
        type: ObjectId,
        ref: "admin"
    },
    title: String,
    price: Number,
    description: String,
})


const purchaseSchema = new Schema({
    courseId: {
        type: ObjectId,
        ref: "course"
    },
    userId: {
        type: ObjectId,
        ref: "user"
    }
})


const UserModel = mongoose.model("user", userSchema);
const AdminModel = mongoose.model("admin", adminSchema);
const CourseModel = mongoose.model("course", courseSchema);
const PurchaseModel = mongoose.model("purchase", purchaseSchema);

module.exports = { UserModel, AdminModel, CourseModel, PurchaseModel };