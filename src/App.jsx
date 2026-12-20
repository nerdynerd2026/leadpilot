import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, Check, ChevronDown, CircleDollarSign,
  Download, Globe2, LayoutDashboard, Menu, MoreHorizontal, Plus, Search,
  Settings, Target, Trash2, TrendingUp, Users, X
} from "lucide-react";

const seedLeads = [
  { id: 1, name: "Thomas de Vries", company: "De Vries Installatietechniek", email: "thomas@devries-install.nl", phone: "+31 6 1234 5678", value: 4800, status: "new", source: "Website", date: "2026-12-18", notes: "Interesse in periodiek onderhoud en offertebeheer." },
  { id: 2, name: "Sanne Bakker", company: "Bakker Klimaatservice", email: "sanne@bakkerklimaat.nl", phone: "+31 6 2345 6789", value: 7200, status: "contact", source: "Referral", date: "2026-12-17", notes: "Terugbellen na intern overleg." },
  { id: 3, name: "Mohammed El Amrani", company: "ME Techniek", email: "info@metechniek.nl", phone: "+31 6 3456 7890", value: 3200, status: "proposal", source: "Google", date: "2026-12-15", notes: "Offerte verstuurd, opvolgen vrijdag." },
  { id: 4, name: "Lisa Jansen", company: "Jansen Duurzaam", email: "lisa@jansenduurzaam.nl", phone: "+31 6 4567 8901", value: 9600, status: "won", source: "Website", date: "2026-12-12", notes: "Akkoord, onboarding plannen." },
  { id: 5, name: "Pieter Smit", company: "Smit Elektrotechniek", email: "pieter@smitelektro.nl", phone: "+31 6 5678 9012", value: 2500, status: "lost", source: "LinkedIn", date: "2026-12-10", notes: "Heeft voorlopig voor een andere oplossing gekozen." }
];

const copy = {
  nl: {
    workspace: "WORKSPACE", overview: "Overzicht", leads: "Leads", customers: "Klanten",
    reports: "Rapportages", settings: "Instellingen", workspaceName: "Mijn bedrijf",
    search: "Zoek leads, bedrijven...", newLead: "Nieuwe lead", welcome: "Goedemiddag",
    subtitle: "Hier is wat er gebeurt met je pipeline.", totalLeads: "Totaal leads",
    pipeline: "Pipeline waarde", wonDeals: "Gewonnen deals", conversion: "Conversie",
    pipelineTitle: "Lead pipeline", viewAll: "Bekijk alle leads", recent: "Recente leads",
    lead: "Lead", company: "Bedrijf", value: "Waarde", status: "Status", date: "Datum",
    actions: "Acties", all: "Alle leads", filter: "Filter op status", noLeads: "Geen leads gevonden.",
    addTitle: "Nieuwe lead toevoegen", name: "Contactpersoon", companyName: "Bedrijfsnaam",
    email: "E-mailadres", phone: "Telefoonnummer", amount: "Geschatte waarde (€)",
    leadSource: "Leadbron", notes: "Notities", cancel: "Annuleren", save: "Lead opslaan",
    new: "Nieuw", contact: "Contact", proposal: "Offerte", won: "Gewonnen", lost: "Verloren",
    language: "Taal", localNotice: "Demo-omgeving · gegevens worden lokaal in deze browser opgeslagen",
    delete: "Verwijderen", edit: "Bewerken", details: "Lead details", export: "Exporteer CSV",
    openDeals: "Open deals", customersText: "Klantenoverzicht komt beschikbaar zodra leads gewonnen zijn.",
    reportsText: "Je rapportages verschijnen hier zodra je meer data hebt.",
    settingsText: "Instellingen voor je LeadPilot-werkruimte.", saved: "Lead opgeslagen",
    deleted: "Lead verwijderd", monthlyTarget: "Maandelijks doel",
    targetHint: "Stel een doel in voor je verkoopteam"
  },
  en: {
    workspace: "WORKSPACE", overview: "Overview", leads: "Leads", customers: "Customers",
    reports: "Reports", settings: "Settings", workspaceName: "My company",
    search: "Search leads, companies...", newLead: "New lead", welcome: "Good afternoon",
    subtitle: "Here's what's happening in your pipeline.", totalLeads: "Total leads",
    pipeline: "Pipeline value", wonDeals: "Won deals", conversion: "Conversion",
    pipelineTitle: "Lead pipeline", viewAll: "View all leads", recent: "Recent leads",
    lead: "Lead", company: "Company", value: "Value", status: "Status", date: "Date",
    actions: "Actions", all: "All leads", filter: "Filter by status", noLeads: "No leads found.",
    addTitle: "Add new lead", name: "Contact person", companyName: "Company name",
    email: "Email address", phone: "Phone number", amount: "Estimated value (€)",
    leadSource: "Lead source", notes: "Notes", cancel: "Cancel", save: "Save lead",
    new: "New", contact: "Contacted", proposal: "Proposal", won: "Won", lost: "Lost",
    language: "Language", localNotice: "Demo workspace · data is stored locally in this browser",
    delete: "Delete", edit: "Edit", details: "Lead details", export: "Export CSV",
    openDeals: "Open deals", customersText: "Your customer overview will appear when leads are won.",
    reportsText: "Your reports will appear here as you collect more data.",
    settingsText: "Settings for your LeadPilot workspace.", saved: "Lead saved",
    deleted: "Lead deleted", monthlyTarget: "Monthly target",
    targetHint: "Set a target for your sales team"
  }
};

const statusOrder = ["new", "contact", "proposal", "won", "lost"];
const money = n => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n || 0);

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem("lp-lang") || "nl");
  const t = copy[lang];
  const [leads, setLeads] = useState(() => {
    try { return JSON.parse(localStorage.getItem("leadpilot-leads")) || seedLeads; }
    catch { return seedLeads; }
  });
  const [page, setPage] = useState("overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const blankForm = () => ({ name:"", company:"", email:"", phone:"", value:"", status:"new", source:"Website", date:new Date().toISOString().slice(0,10), notes:"" });
  const [form, setForm] = useState(blankForm);

  useEffect(() => localStorage.setItem("leadpilot-leads", JSON.stringify(leads)), [leads]);
  useEffect(() => localStorage.setItem("lp-lang", lang), [lang]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(""), 2600); return () => clearTimeout(id); }, [toast]);

  const totalValue = leads.filter(l => !["won","lost"].includes(l.status)).reduce((s,l) => s + Number(l.value || 0), 0);
  const wonValue = leads.filter(l => l.status === "won").reduce((s,l) => s + Number(l.value || 0), 0);
  const openCount = leads.filter(l => !["won","lost"].includes(l.status)).length;
  const conversion = leads.length ? Math.round(leads.filter(l => l.status === "won").length / leads.length * 100) : 0;
  const filtered = useMemo(() => leads.filter(l => {
    const q = query.toLowerCase();
    return (filter === "all" || l.status === filter) &&
      [l.name,l.company,l.email,l.source].some(v => (v || "").toLowerCase().includes(q));
  }).sort((a,b) => b.date.localeCompare(a.date)), [leads, query, filter]);
  const statusLabel = s => t[s] || s;

  const openNew = () => { setEditing(null); setForm(blankForm()); setModal(true); };
  const openEdit = lead => { setEditing(lead.id); setForm({ ...lead, value:String(lead.value ?? "") }); setModal(true); };
  const saveLead = e => {
    e.preventDefault();
    if (!form.name.trim() || !form.company.trim()) return;
    const record = { ...form, id: editing || Date.now(), value: Number(form.value || 0) };
    setLeads(old => editing ? old.map(l => l.id === editing ? record : l) : [record, ...old]);
    setModal(false); setToast(t.saved);
  };
  const removeLead = id => {
    if (!confirm(lang === "nl" ? "Weet je zeker dat je deze lead wilt verwijderen?" : "Are you sure you want to delete this lead?")) return;
    setLeads(old => old.filter(l => l.id !== id)); setSelected(null); setToast(t.deleted);
  };
  const exportCsv = () => {
    const header = ["Name","Company","Email","Phone","Value","Status","Source","Date","Notes"];
    const rows = leads.map(l => [l.name,l.company,l.email,l.phone,l.value,l.status,l.source,l.date,l.notes]);
    const csv = [header,...rows].map(row => row.map(v => `"${String(v ?? "").replaceAll('"','""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff"+csv], { type:"text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href=url; a.download="leadpilot-leads.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const nav = [
    { id:"overview", label:t.overview, icon:LayoutDashboard },
    { id:"leads", label:t.leads, icon:Target, count:leads.length },
    { id:"customers", label:t.customers, icon:Users },
    { id:"reports", label:t.reports, icon:Activity }
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Target size={21}/></div><span>lead<span className="brand-light">pilot</span><sup>®</sup></span></div>
      <div className="workspace-label">{t.workspace}</div>
      <button className="workspace-switch"><div className="workspace-avatar">M</div><span><b>{t.workspaceName}</b><small>Free workspace</small></span><ChevronDown size={15}/></button>
      <div className="nav-label">MENU</div>
      <nav>{nav.map(item => <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => {setPage(item.id);setMobileNav(false);}}><item.icon size={18}/><span>{item.label}</span>{item.count != null && <em>{item.count}</em>}</button>)}</nav>
      <div className="sidebar-bottom">
        <button className={`nav-item ${page === "settings" ? "active" : ""}`} onClick={() => setPage("settings")}><Settings size={18}/><span>{t.settings}</span></button>
        <div className="profile"><div className="profile-avatar">JD</div><div><b>Demo gebruiker</b><small>demo@leadpilot.app</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <button className="icon-btn mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu size={19}/></button>
        <div className="breadcrumbs">Workspace <span>/</span> <b>{page === "overview" ? t.overview : t[page]}</b></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/><kbd>⌘ K</kbd></div>
          <button className="language-btn" onClick={() => setLang(lang === "nl" ? "en" : "nl")} title={t.language}><Globe2 size={16}/>{lang.toUpperCase()}</button>
          <button className="icon-btn notification" title="Notifications"><Bell size={18}/><i/></button>
          <div className="top-avatar">JD</div>
        </div>
      </header>
      <div className="content">
        {page === "overview" && <>
          <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> BUSINESS OVERVIEW</div><h1>{t.welcome}, <span>Jamie.</span></h1><p>{t.subtitle}</p></div><button className="primary-btn" onClick={openNew}><Plus size={17}/>{t.newLead}</button></div>
          <section className="stats-grid">
            <Stat icon={Users} label={t.totalLeads} value={leads.length} trend="+12.8%" positive/>
            <Stat icon={CircleDollarSign} label={t.pipeline} value={money(totalValue)} trend="+8.2%" positive/>
            <Stat icon={TrendingUp} label={t.wonDeals} value={money(wonValue)} trend="+4.6%" positive/>
            <Stat icon={Target} label={t.conversion} value={`${conversion}%`} trend="vs. last month"/>
          </section>
          <div className="dashboard-grid">
            <section className="panel pipeline-panel">
              <div className="panel-heading"><div><h2>{t.pipelineTitle}</h2><p>{t.openDeals}: {openCount}</p></div><button className="text-btn" onClick={() => setPage("leads")}>{t.viewAll} <ArrowUpRight size={15}/></button></div>
              <div className="pipeline-total"><strong>{money(totalValue)}</strong><span><ArrowUpRight size={14}/> Active pipeline</span></div>
              <div className="bar-list">{statusOrder.map(s => {
                const count = leads.filter(l=>l.status===s).length;
                const sum = leads.filter(l=>l.status===s).reduce((a,l)=>a+Number(l.value||0),0);
                const max = Math.max(1,...statusOrder.map(st=>leads.filter(l=>l.status===st).reduce((a,l)=>a+Number(l.value||0),0)));
                return <div className="bar-row" key={s}><div className="bar-meta"><span><i className={`status-dot ${s}`}/>{statusLabel(s)}</span><b>{money(sum)}</b></div><div className="bar-track"><div className={`bar-fill ${s}`} style={{width:`${sum/max*100}%`}}/></div><small>{count} leads</small></div>;
              })}</div>
            </section>
            <section className="panel target-panel">
              <div className="panel-heading"><div><h2>{t.monthlyTarget}</h2><p>{t.targetHint}</p></div><button className="icon-btn"><MoreHorizontal size={18}/></button></div>
              <div className="target-graphic"><div className="target-ring"><div><strong>{Math.min(100,Math.round(wonValue/25000*100))}%</strong><small>achieved</small></div></div></div>
              <div className="target-foot"><div><small>Revenue target</small><b>€25.000</b></div><div><small>Won revenue</small><b>{money(wonValue)}</b></div></div>
            </section>
          </div>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>{t.recent}</h2><p>{lang==="nl"?"Je nieuwste potentiële klanten":"Your latest potential customers"}</p></div><button className="text-btn" onClick={()=>setPage("leads")}>{t.viewAll} <ArrowUpRight size={15}/></button></div><LeadTable leads={filtered.slice(0,5)} t={t} statusLabel={statusLabel} onSelect={setSelected} onEdit={openEdit}/></section>
          <div className="footnote"><span className="live-dot"/>{t.localNotice}</div>
        </>}
        {page === "leads" && <>
          <div className="page-heading"><div><div className="eyebrow">SALES PIPELINE</div><h1>{t.leads}</h1><p>{lang==="nl"?"Beheer en volg al je verkoopkansen.":"Manage and track all your sales opportunities."}</p></div><div className="heading-actions"><button className="secondary-btn" onClick={exportCsv}><Download size={16}/>{t.export}</button><button className="primary-btn" onClick={openNew}><Plus size={17}/>{t.newLead}</button></div></div>
          <section className="panel table-panel full-table"><div className="filter-row"><div className="filter-title">{t.all} <span>{filtered.length}</span></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{t.filter}: {t.all}</option>{statusOrder.map(s=><option value={s} key={s}>{statusLabel(s)}</option>)}</select></div><LeadTable leads={filtered} t={t} statusLabel={statusLabel} onSelect={setSelected} onEdit={openEdit} onDelete={removeLead}/>{filtered.length===0&&<div className="empty-state">{t.noLeads}</div>}</section>
          <div className="footnote"><span className="live-dot"/>{t.localNotice}</div>
        </>}
        {page === "customers" && <SimplePage title={t.customers} text={t.customersText} icon={Users}/>}
        {page === "reports" && <SimplePage title={t.reports} text={t.reportsText} icon={Activity}/>}
        {page === "settings" && <div className="page-heading"><div><div className="eyebrow">WORKSPACE</div><h1>{t.settings}</h1><p>{t.settingsText}</p></div></div>}
      </div>
    </main>
    {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="Close menu"/>}
    {modal && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(false)}><form className="modal" onSubmit={saveLead}>
      <div className="modal-head"><div><div className="eyebrow">LEAD MANAGEMENT</div><h2>{editing ? t.edit : t.addTitle}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={19}/></button></div>
      <div className="form-grid">
        <Field label={t.name}><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Jan Jansen"/></Field>
        <Field label={t.companyName}><input required value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Bedrijfsnaam B.V."/></Field>
        <Field label={t.email}><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="naam@bedrijf.nl"/></Field>
        <Field label={t.phone}><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+31 6 1234 5678"/></Field>
        <Field label={t.amount}><input type="number" min="0" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} placeholder="2500"/></Field>
        <Field label={t.status}><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{statusOrder.map(s=<option value={s} key={s}>{statusLabel(s)}</option>)}</select></Field>
        <Field label={t.leadSource}><select value={form.source} onChange={e=>setForm({...form,source:e.target.value})}>{["Website","Google","Referral","LinkedIn"].map(s=<option key={s}>{s}</option>)}</select></Field>
        <Field label={t.date}><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></Field>
        <Field label={t.notes} wide><textarea rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder={lang==="nl"?"Extra informatie...":"Additional information..."}/></Field>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>{t.cancel}</button><button className="primary-btn" type="submit"><Check size={16}/>{t.save}</button></div>
    </form></div>}
    {selected && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><div className="modal detail-modal">
      <div className="modal-head"><div><div className="eyebrow">{t.details.toUpperCase()}</div><h2>{selected.name}</h2><p>{selected.company}</p></div><button className="icon-btn" onClick={()=>setSelected(null)}><X size={19}/></button></div>
      <div className="detail-list"><Detail label={t.email} value={selected.email}/><Detail label={t.phone} value={selected.phone}/><Detail label={t.value} value={money(selected.value)}/><Detail label={t.status} value={statusLabel(selected.status)}/><Detail label={t.leadSource} value={selected.source}/><Detail label={t.notes} value={selected.notes}/></div>
      <div className="modal-actions"><button className="secondary-btn danger-btn" onClick={()=>removeLead(selected.id)}><Trash2 size={16}/>{t.delete}</button><button className="primary-btn" onClick={()=>{openEdit(selected);setSelected(null);}}>{t.edit}</button></div>
    </div></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function Stat({icon:Icon,label,value,trend,positive}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className={`stat-trend ${positive?"positive":""}`}><ArrowUpRight size={14}/><b>{trend}</b><span>vs. last month</span></div></div>;
}
function LeadTable({leads,t,statusLabel,onSelect,onEdit,onDelete}) {
  return <div className="table-wrap"><table><thead><tr><th>{t.lead}</th><th>{t.company}</th><th>{t.value}</th><th>{t.status}</th><th>{t.date}</th><th/></tr></thead><tbody>{leads.map(l=><tr key={l.id}>
    <td><button className="lead-person" onClick={()=>onSelect(l)}><span className="person-avatar">{l.name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span><span><b>{l.name}</b><small>{l.email}</small></span></button></td>
    <td className="company-cell">{l.company}</td><td className="money-cell">{money(l.value)}</td>
    <td><span className={`pill ${l.status}`}><i/> {statusLabel(l.status)}</span></td>
    <td className="date-cell">{new Date(l.date+"T12:00:00").toLocaleDateString("nl-NL",{day:"2-digit",month:"short",year:"numeric"})}</td>
    <td><div className="row-actions"><button title={t.edit} onClick={()=>onEdit(l)}><MoreHorizontal size={17}/></button>{onDelete&&<button title={t.delete} onClick={()=>onDelete(l.id)}><Trash2 size={15}/></button>}</div></td>
  </tr>)}</tbody></table></div>;
}
function Field({label,children,wide}) { return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>; }
function Detail({label,value}) { return <div className="detail-row"><span>{label}</span><b>{value || "-"}</b></div>; }
function SimplePage({title,text,icon:Icon}) { return <div className="simple-page"><div className="simple-icon"><Icon size={25}/></div><h1>{title}</h1><p>{text}</p><span className="coming-soon">COMING SOON</span></div>; }
