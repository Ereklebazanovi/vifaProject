import type { ReactNode } from "react";
import Breadcrumbs from "../Breadcrumbs";
import type { Crumb } from "../Breadcrumbs";
import { SectionHeading } from "./SectionHeading";

export function ServiceHero({ id, breadcrumbs, title, subtitle, description, actions, facts, children }: {
  id: string;
  breadcrumbs: Crumb[];
  title: string;
  /** Gray second half of the H1, as on the hub pages ("Invento WMS. მარაგების მართვის პროგრამა."). */
  subtitle?: string;
  description: string;
  actions: ReactNode;
  facts?: ReactNode;
  /** The visual on the right; marketing pages leave it out (2026-11-29) and get a text-only hero. */
  children?: ReactNode;
}) {
  return (
    <section className={`it-section it-col it-service-hero${children ? "" : " it-service-hero--text"}`} aria-labelledby={id}>
      <div className="it-service-hero-copy">
        <Breadcrumbs items={breadcrumbs} className="it-service-breadcrumbs" />
        <SectionHeading as="h1" id={id} secondary={subtitle}>{title}</SectionHeading>
        <p>{description}</p>
        <div className="it-service-hero-actions">{actions}</div>
        {facts}
      </div>
      {children}
    </section>
  );
}
