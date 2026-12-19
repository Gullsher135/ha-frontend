import { useEffect, useState } from "react"; import { Link } from "react-router-dom";
import { api } from "../api.js"; import { rs, num, todayPK, fdate } from "../format.js"; import { useAuth } from "../auth.jsx"; import { Loading, Empty, useToast } from "../components/ui.jsx"; import { Num, Ring } from "../components/Motion.jsx"; import { TrendingUp, Receipt, ArrowDownLeft, ArrowUpRight } from "lucide-react";
const U = (u, q) => (u === "carton" ? (q === 1 ? "carton" : "cartons") : u === "kg" ? "kg" : "pcs");
export default function Home() {
  const { user, isOwner } = useAuth(); const toast = useToast(); const [date, setDate] = useState(todayPK()); const [d, setD] = useState(null); const [ps, setPs] = useState(null);
  useEffect(() => { api("/parties?category=trade").then(setPs).catch((e) => toast(e.message, "err")); }, []);
  useEffect(() => { setD(null); api("/reports/today?date=" + date).then(setD).catch((e) => toast(e.message, "err")); }, [date]);
  if (!d || !ps) return <Loading />;
  const rec = ps.filter((p) => p.net > 0).sort((a, b) => b.net - a.net), pay = ps.filter((p) => p.net < 0).sort((a, b) => a.net - b.net);
  const h = +new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }), isToday = date === todayPK();
  const List = ({ rows, tone }) => rows.length ? <ul className="plain">{rows.slice(0, 5).map((p) => <li key={p.id}><Link to={"/parties/" + p.id}><span>{p.name}</span><b className={tone}>{rs(Math.abs(p.net))}</b></Link></li>)}</ul> : <p className="muted pad">Nothing here right now.</p>;
  const hasProd = !!(d.production && d.production.runs > 0), pct = d.month.budget ? Math.round((d.month.spent / d.month.budget) * 100) : null;
  return <>
    <header className="pagehead"><div><h1>{isToday ? (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + ", " + user.name : "Day summary"}</h1><p>{isToday ? "Today, " : ""}{fdate(date)}</p></div>
      <div className="actions"><input type="date" value={date} max={todayPK()} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Choose a day" style={{ width: "auto" }} /><Link className="btn" to="/invoices/new">New invoice</Link></div></header>
    {isOwner && d.pendingInvoices > 0 && <Link to="/invoices?status=pending" className="alert">{d.pendingInvoices} invoice{d.pendingInvoices > 1 ? "s" : ""} waiting for your approval <b>Review</b></Link>}
    {isOwner && d.pendingRates > 0 && <Link to="/rates" className="alert">{d.pendingRates} customer rate{d.pendingRates > 1 ? "s" : ""} waiting for your confirmation <b>Review</b></Link>}
    <section className="bento" aria-label="Summary">
      <div className="tile t6 hero gain"><span className="eyebrow"><TrendingUp size={16} /> Sales</span><strong><Num v={d.sales.goods} f={rs} /></strong><small>{d.sales.count} invoice{d.sales.count === 1 ? "" : "s"}{d.sales.transport > 0 && ` · plus ${rs(d.sales.transport)} transport`}</small></div>
      <div className="tile t3 owe"><span className="eyebrow"><Receipt size={16} /> Expenses</span><strong><Num v={d.expenses.total} f={rs} /></strong><small>{d.expenses.count} entr{d.expenses.count === 1 ? "y" : "ies"}</small></div>
      <div className="tile t3 center"><span className="eyebrow">Month budget</span>{pct != null ? <><Ring pct={pct} tone={pct > 100 ? "over" : pct > 85 ? "warn" : ""} label={`${pct}% of the monthly budget used`} /><small>{rs(d.month.spent)} of {rs(d.month.budget)}</small></> : <><strong><Num v={d.month.spent} f={rs} /></strong><small>spent this month</small></>}</div>
      <div className="tile t3 gain"><span className="eyebrow"><ArrowDownLeft size={16} /> Money to receive</span><strong><Num v={d.receivable} f={rs} /></strong><small>Total owed to you</small></div>
      <div className="tile t3 owe"><span className="eyebrow"><ArrowUpRight size={16} /> Money to pay</span><strong><Num v={d.payable} f={rs} /></strong><small>Total you owe</small></div>
      <div className="tile t6"><span className="eyebrow">Money in and out</span><div className="mini"><div><small>Received</small><b className="gain"><Num v={d.moneyIn} f={rs} /></b></div><div><small>Paid out</small><b className="owe"><Num v={d.moneyOut} f={rs} /></b></div><div><small>This month's expenses</small><b><Num v={d.month.spent} f={rs} /></b></div></div></div>
      <div className={"tile list " + (hasProd ? "t4" : "t6")}><h3>Goods coming in</h3>{d.goodsIn.purchases.length === 0 ? <p className="muted pad">No purchases on this day.</p> : <><ul className="plain">{d.goodsIn.purchases.map((p) => <li key={p.id}><div className="gl"><b>{p.supplier}</b><small>{p.lines.map((l) => `${l.name} ${num(l.kg)} ${l.unit === "piece" ? "pcs" : "kg"}`).join(", ")}</small></div></li>)}</ul><p className="gtot">Total {num(d.goodsIn.kg)} kg{d.goodsIn.pcs > 0 && ` and ${num(d.goodsIn.pcs)} pcs`}</p></>}</div>
      <div className={"tile list " + (hasProd ? "t4" : "t6")}><h3>Goods going out</h3>{d.goodsOut.items.length === 0 ? <p className="muted pad">No invoices on this day.</p> : <><ul className="plain">{d.goodsOut.items.map((i) => <li key={i.name + i.unit}><div className="gl row"><span>{i.name}</span><b>{num(i.qty)} {U(i.unit, i.qty)}</b></div></li>)}</ul><p className="gtot">{d.goodsOut.invoices} invoice{d.goodsOut.invoices === 1 ? "" : "s"}</p></>}</div>
      {hasProd && <div className="tile list t4"><h3>Produced {isToday ? "today" : "on this day"}</h3><ul className="plain">{d.production.items.map((i) => <li key={i.name + i.unit}><div className="gl row"><span>{i.name}</span><b>{num(i.qty)} {U(i.unit, i.qty)}</b></div></li>)}</ul><p className="gtot">Material used {num(d.production.inKg)} kg{d.production.wasteKg > 0 && ` · waste ${num(d.production.wasteKg)} kg`}</p></div>}
      <div className="tile list t6"><h3>Owe you the most</h3><List rows={rec} tone="gain" /></div><div className="tile list t6"><h3>You owe the most</h3><List rows={pay} tone="owe" /></div>
    </section>
    {ps.length === 0 && <Empty title="No customers or suppliers yet" text="Add your first party to start their ledger." action={<Link className="btn" to="/parties">Add a party</Link>} />}
  </>;
}
