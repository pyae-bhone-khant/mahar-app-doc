import DocsHeader from "../components/DocsHeader";
import DocsSidebar from "../components/DocsSidebar";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DocsHeader />
      <div className="docs-shell">
        <DocsSidebar />
        {children}
      </div>
    </>
  );
}
