const mongoose = require("mongoose");



const connectDB = async () => {
    try {
        console.time("dbConnection");

        await mongoose.connect(process.env.MongoDb_String);

        console.timeEnd("dbConnection");
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
