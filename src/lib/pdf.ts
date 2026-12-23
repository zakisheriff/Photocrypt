/**
 * A PDF with one page that shows a picture, and a file attached to it. ChatGPT replaces
 * pictures with smaller ones when they are added, but it leaves the bytes of a PDF alone.
 */
export function pdfWith(
  picture: { jpeg: Uint8Array; width: number; height: number },
  file: Uint8Array,
): Uint8Array<ArrayBuffer> {
  const { jpeg, width, height } = picture;
  const page = new TextEncoder().encode(`q ${width} 0 0 ${height} 0 0 cm /Photo Do Q`);
  const objects: [string, Uint8Array?][] = [
    ["/Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(locked.png) 6 0 R] >> >>"],
    ["/Type /Pages /Kids [3 0 R] /Count 1"],
    [
      `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents 5 0 R /Resources << /XObject << /Photo 4 0 R >> >>`,
    ],
    [
      `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
      jpeg,
    ],
    ["", page],
    ["/Type /Filespec /F (locked.png) /UF (locked.png) /EF << /F 7 0 R >>"],
    ["/Type /EmbeddedFile /Subtype /image#2Fpng", file],
  ];

  const parts: Uint8Array[] = [];
  let length = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? new TextEncoder().encode(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };
  add("%PDF-1.7\n");
  const places = objects.map(([about, stream], i) => {
    const place = length;
    add(`${i + 1} 0 obj\n<< ${about}${stream ? ` /Length ${stream.length}` : ""} >>\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
    return place;
  });
  const table = length;
  add(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (const place of places) add(`${String(place).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);

  const pdf = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    pdf.set(part, at);
    at += part.length;
  }
  return pdf;
}
