
function escapeXml(text) {
  return text.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;"
  })[char]);
}

function wrapText(text, fontSize, maxWidth) {
  const maxChars = Math.floor(maxWidth / (fontSize * 0.58));
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;

    if (test.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);
  return lines;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/femme") {
      const caption = (url.searchParams.get("text") || "") + "?";

      let fontSize = 48;
      let lines = wrapText(caption, fontSize, 441);

      while (lines.length > 4 && fontSize > 20) {
        fontSize -= 2;
        lines = wrapText(caption, fontSize, 441);
      }

      if (lines.length > 4) {
        lines = lines.slice(0, 4);
        lines[3] = lines[3].slice(0, -3) + "...";
      }

      const lineHeight = fontSize * 1.2;
      const startY = 787 - ((lines.length - 1) * lineHeight) / 2;

      const textSvg = lines.map((line, i) =>
        `<text x="240.5" y="${startY + i * lineHeight}"
          text-anchor="middle"
          font-family="Arial, sans-serif"
          font-size="${fontSize}"
          font-weight="bold"
          fill="black">${escapeXml(line)}</text>`
      ).join("");

      const imageUrl = `${url.origin}/femme.jpg`;

      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             xmlns:xlink="http://www.w3.org/1999/xlink"
             width="481" height="867"
             viewBox="0 0 481 867">
          <image href="${imageUrl}"
                 xlink:href="${imageUrl}"
                 width="481" height="867"/>
          <rect x="0" y="707" width="481" height="160"
                fill="white"/>
          ${textSvg}
        </svg>
      `;

      return new Response(svg, {
        headers: {
          "Content-Type": "image/svg+xml",
          "Cache-Control": "no-store"
        }
      });
    }

    return new Response("Sup");
  }
};
