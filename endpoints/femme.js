const express = require("express");
const router = express.Router();

const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const IMAGE_DIR = path.join(__dirname, "../images");


router.get("/", async (req, res) => {
    try {
        const text = String(req.query.text || "") + "?";
        const img = "femme.jpg";

        const imagePath = path.join(IMAGE_DIR, img);

        if (!fs.existsSync(imagePath)) {
            return res.status(404).send("Image not found");
        }

        const original = sharp(imagePath);
        const metadata = await original.metadata();

        const width = metadata.width;
        const originalHeight = metadata.height;

        const padding = 20;
        const captionHeight = 160;

        function wrapText(text, fontSize, maxWidth) {
            const words = text.split(/\s+/);
            const lines = [];
            let line = "";

            for (const word of words) {
                const test = line ? line + " " + word : word;

                if (test.length * fontSize * 0.55 > maxWidth && line) {
                    lines.push(line);
                    line = word;
                } else {
                    line = test;
                }
            }

            if (line) lines.push(line);
            return lines;
        }

        let fontSize = 64;
        let lines;

        while (fontSize >= 12) {
            lines = wrapText(
                text,
                fontSize,
                width - padding * 2
            );

            if (lines.length * fontSize * 1.25 <= captionHeight - padding * 2) {
                break;
            }

            fontSize -= 2;
        }

        const lineHeight = fontSize * 1.25;
        const totalTextHeight = lines.length * lineHeight;
        const startY =
            originalHeight - captionHeight +
            (captionHeight - totalTextHeight) / 2;

        const textElements = lines.map((line, i) => `
            <text
                x="50%"
                y="${startY + i * lineHeight + fontSize * 0.8}"
                text-anchor="middle"
                font-family="Arial, sans-serif"
                font-size="${fontSize}"
                font-weight="bold"
                fill="black">
                ${escapeXml(line)}
            </text>
        `).join("");

        const captionSvg = `
            <svg width="${width}" height="${originalHeight}">
                    <rect
                        x="0"
                        y="${originalHeight - captionHeight}"
                        width="${width}"
                        height="${captionHeight}"
                        fill="white"
                    />
                    ${textElements}
                </svg>`;

        const result = await sharp(imagePath)
            .composite([
                {
                    input: Buffer.from(captionSvg),
                    top: 0,
                    left: 0
                }
            ])
            .jpeg({ quality: 90 })
            .toBuffer();

        res.set("Content-Type", "image/jpeg");
        res.set("Cache-Control", "public, max-age=60");
        res.send(result);

    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to generate image");
    }
});

function escapeXml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

module.exports = router;
