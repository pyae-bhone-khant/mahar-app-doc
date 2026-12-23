"use client";

import Link from "next/link";
import { Download, FileText, Presentation } from "lucide-react";
import { useState } from "react";
import { categories, docs } from "../../content/docs";
import { mediaManifest } from "../../content/media";

const lastUpdated = docs.map((doc) => doc.updatedAt).sort().at(-1) ?? "";
const screenshotCount = Object.values(mediaManifest).flat().filter((item) => item.kind === "screenshot").length;
const videoCount = Object.values(mediaManifest).flat().filter((item) => item.kind === "video").length;

export default function ExportCenter() {
  const [loading, setLoading] = useState<"pptx" | null>(null);
  const [error, setError] = useState("");

  async function downloadPptx() {
    setLoading("pptx");
    setError("");
    try {
      const response = await fetch("/api/presentation");
      if (!response.ok) throw new Error("The PowerPoint could not be generated.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "Mahar-Complete-User-Guide.pptx";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The export failed.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="export-center">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/docs/welcome">Documentation</Link><span>/</span><b>Export Center</b>
      </nav>
      <header className="export-header">
        <span>Export Center</span>
        <h1>Mahar Complete User Guide</h1>
        <p>Learn how to explore and use Mahar through a complete illustrated user guide.</p>
      </header>

      <dl className="export-meta">
        <div><dt>Document</dt><dd>Mahar Complete User Guide</dd></div>
        <div><dt>Coverage</dt><dd>{docs.length} guides across {categories.length} sections</dd></div>
        <div><dt>Media</dt><dd>{screenshotCount} screenshots · {videoCount} video tutorials</dd></div>
        <div><dt>Last updated</dt><dd>{lastUpdated}</dd></div>
      </dl>

      {error && <div className="export-error" role="alert">{error}</div>}
      <div className="export-options">
        <article>
          <span className="export-icon"><FileText size={26} /></span>
          <h2>PDF User Guide</h2>
          <p>Download the complete illustrated Mahar User Guide as a PDF document.</p>
          <a className="btn btn-primary btn-lg" href="/api/pdf" download="Mahar-Complete-User-Guide.pdf">
            <Download size={17} /> Download PDF
          </a>
        </article>
        <article>
          <span className="export-icon"><Presentation size={26} /></span>
          <h2>PowerPoint Presentation</h2>
          <p>Get the complete Mahar presentation with screenshots and step-by-step explanations.</p>
          <button className="btn btn-primary btn-lg" type="button" onClick={downloadPptx} disabled={loading === "pptx"}>
            <Download size={17} /> {loading === "pptx" ? "Preparing presentation..." : "Download PowerPoint"}
          </button>
        </article>
      </div>
    </main>
  );
}
