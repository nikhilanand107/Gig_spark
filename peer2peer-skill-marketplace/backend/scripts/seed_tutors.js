const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, "../.env") });

const TUTORS = [
    {
        name: "Sarah Chen",
        email: "sarah@example.com",
        password: "password123",
        role: "tutor",
        bio: "Senior full-stack engineer with 8 years of experience. Passionate about teaching React and modern web development.",
        skills: ["React", "Node.js", "TypeScript", "MongoDB"],
        hourlyRate: 45,
        averageRating: 4.9,
        ratingCount: 128,
        totalSessions: 312,
        isActive: true,
    },
    {
        name: "Alex Kumar",
        email: "alex@example.com",
        password: "password123",
        role: "tutor",
        bio: "ML engineer at a leading AI startup. Specialises in PyTorch, scikit-learn, and data science workflows.",
        skills: ["Python", "ML", "PyTorch", "Data Science"],
        hourlyRate: 60,
        averageRating: 4.8,
        ratingCount: 95,
        totalSessions: 210,
        isActive: true,
    },
    {
        name: "Maria López",
        email: "maria@example.com",
        password: "password123",
        role: "tutor",
        bio: "Lead designer with a portfolio spanning fintech, health-tech, and e-commerce. Figma expert.",
        skills: ["Figma", "UI/UX", "Prototyping", "Design Systems"],
        hourlyRate: 55,
        averageRating: 4.7,
        ratingCount: 74,
        totalSessions: 180,
        isActive: true,
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB...");

        for (const tutorData of TUTORS) {
            const exists = await User.findOne({ email: tutorData.email });
            if (exists) {
                console.log(`Tutor ${tutorData.name} already exists. Skipping.`);
                continue;
            }

            // Hash password
            const salt = await bcrypt.genSalt(10);
            tutorData.password = await bcrypt.hash(tutorData.password, salt);

            await User.create(tutorData);
            console.log(`Tutor ${tutorData.name} created.`);
        }

        console.log("Seeding complete!");
        process.exit();
    } catch (err) {
        console.error("Seeding failed:", err.message);
        process.exit(1);
    }
};

seedDB();
