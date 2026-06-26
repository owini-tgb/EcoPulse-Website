require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
const { Resend } = require("resend");

const app = express(); 

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(express.static(__dirname));

const resend = new Resend(process.env.RESEND_API_KEY);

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




app.post("/chat", async (req, res) => {
    console.log("🔥 CHAT ROUTE HIT");

    try {
        const message = req.body.message;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: message }]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        console.log("🔥 GEMINI RESPONSE:");
        console.log(JSON.stringify(data, null, 2));

        let reply = "No response from AI";

        if (data.candidates?.length > 0) {
            reply = data.candidates[0].content.parts[0].text;
        } else if (data.error) {
            reply = data.error.message;
        }

        res.json({ reply });

    } catch (error) {
        console.log(error);
        res.json({ reply: "Server error" });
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


app.get("/news", async (req, res) => {

    try {

        const categories = {
            climate: '"climate change" OR climate',
            disasters: 'earthquake OR flood OR cyclone OR wildfire OR tsunami',
            sustainability: 'sustainability OR recycling OR conservation',
            renewable: '"renewable energy" OR solar OR wind OR hydropower'
        };

        const results = {};

        function isRelevant(article, keywords) {

            const text = `${article.title || ""} ${article.description || ""}`.toLowerCase();

            return keywords.some(k => text.includes(k));
        }

        for (const key in categories) {

            const query = encodeURIComponent(categories[key]);

            const response = await fetch(
                `https://newsapi.org/v2/everything?q=${query}&language=en&sortBy=publishedAt&pageSize=15&apiKey=${process.env.NEWS_API_KEY}`
            );

            const data = await response.json();
            console.log(data);

            const keywordsMap = {
                climate: ["climate", "global warming", "carbon", "emissions"],
                disasters: ["earthquake", "flood", "cyclone", "wildfire", "tsunami"],
                sustainability: ["sustainability", "recycling", "green", "conservation"],
                renewable: ["solar", "wind", "renewable", "hydro"]
            };

            const articles = data.articles || [];

            const blockedWords = [
                "prime day",
                "iphone",
                "apple",
                "camera",
                "laptop",
                "gaming",
                "football",
                "soccer",
                "celebrity",
                "movie",
                "netflix",
                "fashion",
                "stocks",
                "bitcoin",
                "crypto"
            ];

            results[key] = articles
                .filter(article => {

                    const text = `${article.title || ""} ${article.description || ""}`.toLowerCase();

                    const relevant = keywordsMap[key].some(word =>
                        text.includes(word)
                    );

                    const junkScore = blockedWords.filter(word =>
                        text.includes(word)
                    ).length;

                    if (!article.urlToImage) return false;

                    return relevant && junkScore < 2;
                })
                .slice(0, 4);
            }
        res.json(results);


    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Failed to load news."
        });

    }

});

app.post("/report", async (req, res) => {
    console.log("🚨 REPORT ROUTE HIT");

    const {
        fullname, email, phone,
        location, type, severity,
        people, description
    } = req.body;

    const sql = `
        INSERT INTO disaster_reports
        (fullname, email, phone, location, type, severity, people, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        fullname, email, phone,
        location, type, severity,
        people, description
    ];

    db.query(sql, values, async (err, result) => {

        if (err) {
            return res.status(500).json({ message: "Database error" });
        }

        try {
            const response = await resend.emails.send({
                from: "EcoPulse <onboarding@resend.dev>",
                to: ["jagathpag@gmail.com"],
                subject: `🚨 New Disaster Report: ${type}`,
                html: `
                    <h2>🚨 New Disaster Report</h2>

                    <h3>👤 Reporter Info</h3>
                    <p><b>Name:</b> ${fullname}</p>
                    <p><b>Email:</b> ${email}</p>
                    <p><b>Phone:</b> ${phone}</p>

                    <h3>📍 Disaster Details</h3>
                    <p><b>Location:</b> ${location}</p>
                    <p><b>Type:</b> ${type}</p>
                    <p><b>Severity:</b> ${severity}</p>
                    <p><b>People Affected:</b> ${people}</p>

                    <h3>📝 Description</h3>
                    <p>${description}</p>
                `
            });

            console.log("Resend response:", response);

        } catch (e) {
            console.error("Email failed:");
            console.error(e);
        }

        res.json({
            message: "Report saved successfully",
            id: result.insertId
        });
    });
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

