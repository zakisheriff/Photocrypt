/** Describes the page to search engines. Nothing is shown to visitors. */
export function StructuredData({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps text in the data from ever closing the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
