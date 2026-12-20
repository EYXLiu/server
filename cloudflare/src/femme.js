
import { Image } from "imagescript";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.searchParams.has("t")) {
      url.searchParams.set("t", Date.now().toString());

      return new Response(null, {
        status: 302,
        headers: {
          "Location": url.toString(),
          "Cache-Control": "no-cache, no-store, must-revalidate",
        },
      });
    }

    if (url.pathname === "/femme") {
        try {
            const caption = ((url.searchParams.get("text") || "") + "?").slice(0, 300);

            const imageResponse = await env.ASSETS.fetch(
                new Request(new URL("/femme.jpg", request.url))
            );

            const fontResponse = await env.ASSETS.fetch(
                new Request(new URL("/Arial-Bold.ttf", request.url))
            );

            if (!imageResponse.ok || !fontResponse.ok) {
                return new Response("Image or font file not found", {
                status: 404
                });
            }

            const image = await Image.decode(
                await imageResponse.arrayBuffer()
            );

            const font = await fontResponse.arrayBuffer();

            const strip = new Image(481, 160).fill(0xffffffff);
            image.composite(strip, { x: 0, y: 707 });

            const maxWidth = 441;
            const maxHeight = 140;

            function wrapText(text, maxChars) {
                const words = text.trim().split(/\s+/);
                const lines = [];
                let line = "";

                for (const word of words) {
                    const test = line ? line + " " + word : word;

                    if (test.length <= maxChars) {
                        line = test;
                    } else {
                        if (line) lines.push(line);

                        if (word.length > maxChars) {
                            for (let i = 0; i < word.length; i += maxChars) {
                                lines.push(word.slice(i, i + maxChars));
                            }
                            line = "";
                        } else {
                            line = word;
                        }
                    }
                }

                if (line) lines.push(line);

                return lines;
            }

            let fontSize = 110;
            let lines = [];

            while (fontSize >= 12) {
                const maxChars = Math.floor(7 * (96 / fontSize));

                const candidate = wrapText(caption, maxChars);

                if (candidate.length * fontSize * 1.15 <= maxHeight) {
                    lines = candidate;
                    break;
                }

                fontSize -= 2;
            }

            if (lines.length === 0) {
                fontSize = 12;
                lines = wrapText(caption, Math.floor(441 / (fontSize * 0.55)));
            }

            const text = await Image.renderText(lines.join("\n"), {
                font,
                size: fontSize,
                color: 0x000000ff,
                width: maxWidth,
                height: maxHeight,
                horizontalAlign: "center",
                verticalAlign: "middle"
            });

            image.composite(text, { x: 20, y: 717 });

            const jpg = await image.encodeJPEG({ quality: 90 });

            return new Response(jpg, {
                headers: {
                    "Content-Type": "image/jpeg",
                    "Cache-Control": "no-cache, no-store, must-revalidate",
                }
            });
        } catch (error) {
        return new Response(error.message, { status: 500 });
        }
    }

    return new Response("Sup");
  }
};
