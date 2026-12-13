export type ToolbarItem = {
  key: string;
  label: string;
  detail?: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
};

type ToolbarProps = {
  items: ToolbarItem[];
  secondary?: ToolbarItem[];
  label: string;
};

function actionButton(item: ToolbarItem) {
  return (
    <button
      key={item.key}
      type="button"
      className="ds-toolbar__item"
      onClick={item.onClick}
      disabled={item.disabled}
      title={item.title}
    >
      <span className="ds-toolbar__label">{item.label}</span>
      {item.detail && <span className="ds-toolbar__index">{item.detail}</span>}
    </button>
  );
}

export default function Toolbar({ items, secondary, label }: ToolbarProps) {
  return (
    <div className="ds-toolbar" role="group" aria-label={label}>
      <div className="ds-toolbar__primary">{items.map(actionButton)}</div>
      {secondary && <div className="ds-toolbar__secondary">{secondary.map(actionButton)}</div>}
    </div>
  );
}
