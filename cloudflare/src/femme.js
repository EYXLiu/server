
import { Image } from "imagescript";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/femme") {
        try {
        const caption = (url.searchParams.get("text") || "") + "?"
            .slice(0, 300);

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

        const text = await Image.renderText(caption, {
            font,
            size: 48,
            color: 0x000000ff,
            width: 441,
            height: 140,
            horizontalAlign: "center",
            verticalAlign: "middle",
            wrapStyle: "word"
        });

        image.composite(text, { x: 20, y: 717 });

        const jpg = await image.encodeJPEG({ quality: 90 });

        return new Response(jpg, {
            headers: {
            "Content-Type": "image/jpeg",
            "Cache-Control": "no-store"
            }
        });

        } catch (error) {
        return new Response(error.message, { status: 500 });
        }
    }

    return new Response("Sup");
  }
};
