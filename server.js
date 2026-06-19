require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const OpenAI = require("openai");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JWT_SECRET = "ecopulse_secret_key_123"; 

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post("/chat", verifyToken, async (req, res) => {

    const { message } = req.body;

    try {

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are EcoPulse AI. Answer climate, sustainability, weather and environmental questions."
                },
                {
                    role: "user",
                    content: message
                }
            ]
        });

        res.json({
            reply: completion.choices[0].message.content
        });

    } catch (error) {

        res.status(500).json({
            reply: "Something went wrong."
        });
    }
});

app.post("/register", async (req, res) => {

    const { fullname, email, password } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users(fullname, email, password) VALUES (?, ?, ?)",
            [fullname, email, hashedPassword],
            (err) => {

                if (err) {
                    return res.status(400).json({
                        success: false,
                        message: "Email already exists."
                    });
                }

                res.json({
                    success: true,
                    message: "Registration successful!"
                });

            }
        );

    } catch {

        res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

});

app.post("/login", (req, res) => {

    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Server error"
                });
            }

            if (results.length === 0) {
                return res.json({
                    success: false,
                    message: "User not found"
                });
            }

            const valid = await bcrypt.compare(password, results[0].password);

            if (!valid) {
                return res.json({
                    success: false,
                    message: "Incorrect password"
                });
            }

            res.json({
                success: true,
                message: "Login successful",
                user: {
                    id: results[0].id,
                    email: results[0].email,
                    fullname: results[0].fullname
                }
            });

        }
    );
});

app.post("/reset-password", async (req, res) => {

    const { email, newPassword } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Server error"
                });
            }

            if (results.length === 0) {
                return res.json({
                    success: false,
                    message: "Email not found"
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);

            db.query(
                "UPDATE users SET password = ? WHERE email = ?",
                [hashedPassword, email],
                (err2) => {

                    if (err2) {
                        return res.status(500).json({
                            success: false,
                            message: "Failed to update password"
                        });
                    }

                    res.json({
                        success: true,
                        message: "Password updated successfully"
                    });

                }
            );

        }
    );
});
app.get("/", (req, res) => {
    res.send("EcoPulse AI Server is Running!");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

function verifyToken(req, res, next) {

    const token = req.headers["authorization"];

    if (!token) {
        return res.status(403).json({ message: "No token provided" });
    }

    try {

        const decoded = jwt.verify(token.split(" ")[1], JWT_SECRET);
        req.user = decoded;
        next();

    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "mysqlowini",
    database: "ecopulse"
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
    } else {
        console.log("Connected to MySQL");
    }
});

