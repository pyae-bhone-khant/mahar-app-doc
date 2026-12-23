import type { Metadata } from "next";
import Link from "next/link";
import { docs, getDoc } from "../../content/docs";
import { ScreenshotPlaceholder, VideoTutorial } from "../../components/MediaPlaceholders";
import Callout from "../../components/Callout";
import ArticleChrome from "../../components/ArticleChrome";
import { mediaManifest, type MediaSpec } from "../../content/media";

export function generateStaticParams() {
  return [{ slug: undefined }, ...docs.map((doc) => ({ slug: [doc.slug] }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getDoc(slug?.[0] || "welcome");
  return article ? { title: article.title, description: article.description } : { title: "Documentation" };
}

function MediaFigure({ item }: { item: MediaSpec }) {
  const uploadLocation = `public${item.path}`;
  if (item.kind === "screenshot") {
    return (
      <ScreenshotPlaceholder
        title={item.title}
        description={item.description}
        alt={item.alt}
        src={item.path}
        filename={item.filename}
        uploadLocation={uploadLocation}
      />
    );
  }
  return (
    <VideoTutorial
      title={item.title}
      description={item.description}
      url={item.path}
      duration={item.duration}
      filename={item.filename}
      uploadLocation={uploadLocation}
    />
  );
}

export default async function DocPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const article = getDoc(slug?.[0] || "welcome") || docs[0];
  const articleIndex = docs.findIndex((doc) => doc.slug === article.slug);
  const previous = articleIndex > 0 ? docs[articleIndex - 1] : undefined;
  const next = articleIndex >= 0 && articleIndex < docs.length - 1 ? docs[articleIndex + 1] : undefined;
  const related = article.related.map(getDoc).filter((doc): doc is typeof docs[number] => Boolean(doc));

  const media = mediaManifest[article.slug] || [];
  const mediaBySection = new Map<string, MediaSpec[]>();
  const unassignedMedia: MediaSpec[] = [];
  for (const item of media) {
    if (item.section) {
      const list = mediaBySection.get(item.section) || [];
      list.push(item);
      mediaBySection.set(item.section, list);
    } else {
      unassignedMedia.push(item);
    }
  }

  return (
    <>
      <main className="article-main">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/docs/welcome">Documentation</Link>
          <span>/</span>
          <span>{article.category}</span>
          <span>/</span>
          <b>{article.title}</b>
        </nav>
        <article className="article">
          <header className="article-header">
            <div className="article-status"><span>{article.category}</span><span className={`status status-${article.status}`}>{article.status === "not-verified" ? "Not Verified" : article.status === "limited" ? "Limited Verification" : "Verified"}</span></div>
            <h1>{article.title}</h1>
            <p className="article-lead">{article.description}</p>
            <div className="article-meta"><span>{article.readingMinutes} min read</span><span>Updated {article.updatedAt}</span></div>
          </header>

          {article.status === "not-verified" && (
            <Callout type="important" title="Not Verified">
              This workflow could not be verified in the public official sources. Exact app instructions are intentionally omitted.
            </Callout>
          )}
          {article.status === "limited" && (
            <Callout type="warning" title="Limited verification">
              Only the information in official public sources is published here. Region, app version, and platform details may vary.
            </Callout>
          )}

          {article.sections.map((section, sectionIndex) => (
            <section className="article-section" id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.list && (
                section.list.ordered ? (
                  <ol>{section.list.items.map((item) => <li key={item}>{item}</li>)}</ol>
                ) : (
                  <ul>{section.list.items.map((item) => <li key={item}>{item}</li>)}</ul>
                )
              )}
              {(mediaBySection.get(section.id) || []).map((item) => <MediaFigure item={item} key={item.filename} />)}
              {article.slug === "download-app" && sectionIndex === 0 && (
                <Callout type="tip" title="Official download">
                  Download only from <a href="https://play.google.com/store/apps/details?id=com.abccontent.mahartv" target="_blank" rel="noreferrer">Google Play</a> or a link published on the official Mahar website.
                </Callout>
              )}
            </section>
          ))}

          {unassignedMedia.length > 0 && (
            <section className="article-section">
              <h2>Media for this article</h2>
              {unassignedMedia.map((item) => <MediaFigure item={item} key={item.filename} />)}
            </section>
          )}

          {related.length > 0 && (
            <section className="related-section">
              <h2>Related documentation</h2>
              <div className="related-grid">
                {related.map((doc) => (
                  <Link href={`/docs/${doc.slug}`} key={doc.slug}><span>{doc.category}</span><strong>{doc.title}</strong><p>{doc.description}</p></Link>
                ))}
              </div>
            </section>
          )}
        </article>
        <ArticleChrome previous={previous} next={next} />
      </main>

      <aside className="toc no-print">
        <h2>On this page</h2>
        {article.sections.map((section) => <a href={`#${section.id}`} key={section.id}>{section.title}</a>)}
        <div className="toc-source"><span>Source status</span><strong>{article.status === "verified" ? "Official sources" : article.status === "limited" ? "Partial verification" : "Not verified"}</strong></div>
      </aside>
    </>
  );
}
