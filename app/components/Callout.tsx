import { AlertTriangle, Info, Lightbulb, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

type CalloutProps = {
  type?: "info" | "tip" | "warning" | "important";
  title: string;
  children: ReactNode;
};

export default function Callout({ type = "info", title, children }: CalloutProps) {
  const Icon = type === "tip" ? Lightbulb : type === "warning" ? AlertTriangle : type === "important" ? ShieldAlert : Info;
  return (
    <aside className={`callout callout-${type}`}>
      <Icon size={20} />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </aside>
  );
}
