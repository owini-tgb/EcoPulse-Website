require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post("/chat", async (req, res) => {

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

app.get("/", (req, res) => {
    res.send("EcoPulse AI Server is Running!");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});