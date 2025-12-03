import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));

const GEMINI_API_KEY = "AIzaSyBCAQkY9FBNONb2pPnZeC5ozgPxtBUCgjY";

app.post("/analyze", async (req, res) => {
    try {
        const { image } = req.body;
        const base64 = image.split(",")[1];

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `
얼굴 사진을 분석해 닮은 동물 TOP3을 선정하세요.

출력 형식 (JSON만):
{
  "face_summary": "얼굴 특징 요약",
  "animals": [
    { "animal": "동물", "similarity": 숫자, "reason": "간단한 이유" },
    { "animal": "동물", "similarity": 숫자, "reason": "간단한 이유" },
    { "animal": "동물", "similarity": 숫자, "reason": "간단한 이유" }
  ]
}

규칙:
- similarity 높은 순으로 정렬
- 이유는 짧게
- JSON 외 추가 텍스트 금지
                                    `
                                },
                                {
                                    inline_data: {
                                        mime_type: "image/jpeg",
                                        data: base64
                                    }
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const clean = text.replace(/```json|```/g, "").trim();

        res.json(JSON.parse(clean));

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Server Error" });
    }
});

app.listen(3000, () => {
    console.log("🚀 Server running at http://localhost:3000");
});
