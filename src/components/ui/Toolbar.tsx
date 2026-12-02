export type ToolbarItem = {
  key: string;
  index: string;
  label: string;
  detail?: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
};

type ToolbarProps = {
  items: ToolbarItem[];
  label: string;
};

/** A divided command bar: numbered text actions instead of an emoji tile grid. */
export default function Toolbar({ items, label }: ToolbarProps) {
  return (
    <div className="ds-toolbar" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className="ds-toolbar__item"
          onClick={item.onClick}
          disabled={item.disabled}
          title={item.title}
        >
          <span className="ds-toolbar__index">{item.index}</span>
          <span className="ds-toolbar__label">{item.label}</span>
          {item.detail && <span className="ds-toolbar__index" style={{ color: "var(--ds-muted)" }}>{item.detail}</span>}
        </button>
      ))}
    </div>
  );
}
