const express = require("express");
const jwt = require("jsonwebtoken");
const { userRouter } = require("./routes/user.js");
const { adminRouter } = require("./routes/admin.js");
const { default: mongoose } = require("mongoose");
const app = express();
require('dotenv').config()

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api/v1/user", userRouter);

app.use("/api/v1/admin", adminRouter);



mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("db connected")
    })


app.listen(3000, () => {
    console.log(`server is listening to port 3000`)
});