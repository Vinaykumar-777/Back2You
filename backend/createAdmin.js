require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const User = require("./models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer.trim());
        });
    });
};

const createAdmin = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("\n================================");
        console.log("   Back2You Admin Setup");
        console.log("================================\n");

        const name = await ask("Enter admin name: ");
        const studentId = await ask("Enter admin ID: ");
        const email = (await ask("Enter admin email: ")).toLowerCase();
        const password = await ask("Enter admin password: ");

        if (!name || !studentId || !email || !password) {
            throw new Error("All fields are required.");
        }

        if (password.length < 6) {
            throw new Error("Password must contain at least 6 characters.");
        }

        const existingUser = await User.findOne({
            $or: [
                { email },
                { studentId }
            ]
        });

        if (existingUser) {
            throw new Error(
                "This email or admin ID is already registered."
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name,
            studentId,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("\nAdmin account created successfully!");
        console.log("Admin Name:", admin.name);
        console.log("Admin Email:", admin.email);
        console.log("Admin Role:", admin.role);

    } catch (error) {
        console.error("\nAdmin setup failed:", error.message);

    } finally {
        rl.close();
        await mongoose.disconnect();
    }
};

createAdmin();