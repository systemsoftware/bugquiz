const express = require("express");
const app = express();
const axios = require("axios");

const GOOGLE_API_KEY = process.env.GEMINI_KEY;

const run = async (lang) => {
  try {
    const prompt = `Write buggy code that will throw an error when run in ${lang}. 
    IMPORTANT: RESPOND ONLY LIKE THIS: { "code":"CODE", "correct_error":"ERROR", "other_errors":["ERROR1", "ERROR2", ...] } OR MY APP WILL CRASH. MAKE SURE YOU ADD 3 WRONG ERRORS TO "other_errors." NO MARKDOWN OR ANYTHING ELSE.
    `;

    const requestData = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const req = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" +
        GOOGLE_API_KEY,
      requestData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
      { validateStatus: false }
    );
    console.log(req.data.candidates[0].content.parts[0].text);
    return req.data.candidates[0].content.parts[0].text;
  } catch (e) {
    return { _error: e.message };
  }
};

app.get("/new", async (req, res) => {
  try {
    const data = await run(req.query.lang);
    res.json(JSON.parse(data));
  } catch (e) {
    res.json({ error: e.message });
  }
});

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server is running on port 3000");
});
