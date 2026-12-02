import type { ReactNode } from "react";

type PageHeadProps = {
  kicker?: string;
  title: string;
  dek?: string;
  aside?: ReactNode;
};

/** Editorial page opening: small catalog label, large serif title, optional right-hand ledger. */
export default function PageHead({ kicker, title, dek, aside }: PageHeadProps) {
  return (
    <header className="ds-pagehead">
      <div>
        {kicker && <span className="ds-kicker">{kicker}</span>}
        <h1 className="ds-display">{title}</h1>
        {dek && <p className="ds-dek">{dek}</p>}
      </div>
      {aside && <div className="ds-pagehead__aside">{aside}</div>}
    </header>
  );
}
