// Result of a check, used by the verification table and the Match. Never color alone: the word always shows.
const styles = {
  match: "bg-ink text-paper",
  partial: "border border-ink text-ink",
  gap: "border border-dashed border-stone text-stone",
};

const StatusTag = ({ status, children }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 font-mono text-xs font-semibold ${styles[status]}`}>
    {children ?? status}
  </span>
);

export default StatusTag;
