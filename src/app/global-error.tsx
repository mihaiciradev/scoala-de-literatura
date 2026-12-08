"use client";

/*
 * Ultima plasă de siguranță: apare doar dacă nici structura de bază a site-ului nu se poate încărca.
 * Nu are acces la stilurile site-ului, așa că folosește stiluri scrise direct aici.
 */
export default function GlobalError({ error }: { error: unknown; retry: () => void }) {
  console.error(error);
  return (
    <html lang="ro">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fbf8f3",
          color: "#1f1a17",
          fontFamily: "Georgia, 'Times New Roman', serif",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <title>Pagina nu s-a putut încărca</title>
        <div style={{ maxWidth: 620 }}>
          <h1 style={{ fontSize: 34, margin: "0 0 16px" }}>Pagina nu s-a putut încărca</h1>
          <p style={{ fontSize: 21, lineHeight: 1.5, margin: "0 0 32px", fontFamily: "system-ui, sans-serif" }}>
            Nu vă faceți griji: ce ați salvat nu s-a pierdut. De cele mai multe ori, site-ul tocmai a fost actualizat
            și pagina trebuie doar reîncărcată.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              fontSize: 20,
              fontWeight: 600,
              padding: "14px 28px",
              borderRadius: 12,
              border: "none",
              background: "#8b1e2d",
              color: "#fff",
              cursor: "pointer",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Reîncarcă pagina
          </button>
        </div>
      </body>
    </html>
  );
}
