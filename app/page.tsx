import Link from "next/link";
import { ArrowRight, Compass, Download, ExternalLink, Mail, Music2, Play, Tv } from "lucide-react";
import DocsHeader from "./components/DocsHeader";
import HomeSearch from "./components/HomeSearch";

export default function Home() {
  return (
    <>
      <DocsHeader />
      <main className="home-page">
        <section className="home-hero">
          <span className="eyebrow">Mahar Documentation</span>
          <h1>How can we help you?</h1>
          <HomeSearch />
        </section>

        <section className="home-section">
          <div className="section-heading"><div><span>Popular topics</span><h2>Explore Mahar</h2></div></div>
          <div className="topic-grid">
            <Link className="topic-card" href="/docs/movie-overview"><span className="topic-icon red"><Play size={22} /></span><div><h3>Mahar Movie</h3><p>Browse releases and open series pages with trailers.</p></div><ArrowRight size={18} /></Link>
            <Link className="topic-card" href="/docs/music-overview"><span className="topic-icon rose"><Music2 size={22} /></span><div><h3>Mahar Music</h3><p>Explore trending songs and playlists.</p></div><ArrowRight size={18} /></Link>
            <Link className="topic-card" href="/docs/live-tv"><span className="topic-icon blue"><Tv size={22} /></span><div><h3>Mahar Live TV</h3><p>Find the live channel and today&rsquo;s schedule.</p></div><ArrowRight size={18} /></Link>
            <Link className="topic-card" href="/docs/website-navigation"><span className="topic-icon gray"><Compass size={22} /></span><div><h3>Website tour</h3><p>Learn every page and menu on mahar.app.</p></div><ArrowRight size={18} /></Link>
          </div>
        </section>

        <section className="home-section getting-started">
          <div className="section-heading"><div><span>Getting started</span><h2>Set up Mahar</h2></div><Link href="/docs/welcome">View all <ArrowRight size={16} /></Link></div>
          <div className="guide-grid">
            <Link href="/docs/website-navigation"><span>01</span><h3>Tour the website</h3><p>Learn the header, homepage sections, and footer.</p></Link>
            <Link href="/docs/download-app"><span>02</span><h3>Get the app</h3><p>Official downloads for phone, tablet, and TV.</p></Link>
            <Link href="/docs/exploring-movies"><span>03</span><h3>Browse movies</h3><p>Step-by-step guide to the catalog and series pages.</p></Link>
          </div>
        </section>

        <section className="home-section faq-section">
          <div className="section-heading"><div><span>Frequently asked questions</span><h2>Quick answers</h2></div></div>
          <div className="faq-grid">
            <details><summary>Do I need an account to browse mahar.app?</summary><p>No. The catalog, series pages, music, and live TV are all open to visitors without signing in.</p></details>
            <details><summary>Where do I watch videos?</summary><p>The website is for browsing. Watch Now opens the official player, and full playback happens in the Mahar app.</p></details>
            <details><summary>How do I contact Mahar support?</summary><p>Call 9711, 09422422001, or 09422422009, or email contact@mahar.com.</p></details>
            <details><summary>Where is the full FAQ?</summary><p>The Help Center link in the header opens the official FAQ site at faq.maharmovie.com.</p></details>
          </div>
        </section>

        <section className="support-banner">
          <div><span className="topic-icon red"><Mail size={21} /></span><div><h2>Still need help?</h2><p>Contact Mahar support through an official channel.</p></div></div>
          <Link href="/docs/contact-support">Contact support <ArrowRight size={16} /></Link>
        </section>
        <section className="home-export-link">
          <div><span className="topic-icon red"><Download size={21} /></span><div><h2>Export the complete guide</h2><p>Download the Mahar User Guide as PDF or PowerPoint.</p></div></div>
          <Link href="/docs/export">Open Export Center <ArrowRight size={16} /></Link>
        </section>
      </main>
      <footer className="home-footer no-print"><span>© 2026 Mahar Documentation</span><div><a href="https://www.mahar.app/privacy-policy/" target="_blank" rel="noreferrer">Privacy</a><a href="https://www.mahar.app/terms-conditions/" target="_blank" rel="noreferrer">Terms</a><a href="https://www.mahar.app/" target="_blank" rel="noreferrer">Mahar <ExternalLink size={13} /></a></div></footer>
    </>
  );
}
