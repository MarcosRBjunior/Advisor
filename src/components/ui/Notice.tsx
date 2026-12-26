interface NoticeProps {
  text: string;
  role?: "alert";
  action?: { label: string; onClick: () => void };
}

export function Notice({ text, role, action }: NoticeProps) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface p-6 text-center"
    >
      <p>{text}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
