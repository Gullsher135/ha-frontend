// Items grouped by kind (raw material, finished products, B-grade, waste, other) so a long list is easy to scan. Use inside a <select>.
export const KIND_ORDER = [["raw", "Raw material"], ["product", "Finished products"], ["b_grade", "B-grade goods"], ["waste", "Waste"], ["other", "Other"]];
export function ItemOptions({ items }) {
  return KIND_ORDER.map(([k, label]) => [label, items.filter((x) => (x.kind || "product") === k).sort((a, b) => a.name.localeCompare(b.name))]).filter(([, a]) => a.length)
    .map(([label, a]) => <optgroup key={label} label={label}>{a.map((x) => <option key={x._id} value={x._id}>{x.name}</option>)}</optgroup>);
}
