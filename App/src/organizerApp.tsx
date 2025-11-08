// OrganizerApp.tsx — full Cyber Clean UI
import React, { useState } from "react";
import { useOrganizerLogic, MyDaySection, daysBetween, isoDateToday } from "./organizerLogic";

export default function OrganizerApp() {
  const logic = useOrganizerLogic();
  const { state } = logic;
  const [tab, setTab] = useState<
    "tasks" | "myday" | "expenses" | "notes" | "payments"
  >("tasks");

  // Toast notification
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <div id="dayflow-app">
      <div className="app-shell">
        {/* Header */}
        <header className="app-header">
          <div className="brand">
            <div className="logo">DF</div>
            <h1>DayFlow</h1>
          </div>
          <div className="tabs">
            {["tasks", "myday", "expenses", "notes", "payments"].map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                onClick={() => setTab(t as any)}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        {/* Main content */}
        <main className="app-main">
          {tab === "tasks" && <TasksSection logic={logic} showToast={showToast} />}
          {tab === "myday" && <MyDaySectionUI logic={logic} showToast={showToast} />}
          {tab === "expenses" && <ExpensesSection logic={logic} showToast={showToast} />}
          {tab === "notes" && <NotesSection logic={logic} showToast={showToast} />}
          {tab === "payments" && <PaymentsSection logic={logic} showToast={showToast} />}
        </main>
      </div>

      {/* Toast */}
      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}

/* -------------------- TASKS -------------------- */
function TasksSection({ logic, showToast }: any) {
  const [text, setText] = useState("");
  const [due, setDue] = useState<string | null>(null);

  return (
    <div className="section">
      <h2>Tasks</h2>
      <div className="grid-3">
        <div className="card">
          <div className="kv"><div className="label">Totale</div><div className="value">{logic.state.tasks.length}</div></div>
          <div className="kv"><div className="label">Completati</div><div className="value">{logic.state.tasks.filter((t: any)=>t.done).length}</div></div>
        </div>
        <div className="card">
          <input
            className="input"
            placeholder="Nuovo task..."
            value={text}
            onChange={(e)=>setText(e.target.value)}
          />
          <input
            className="input"
            type="date"
            value={due||""}
            onChange={e=>setDue(e.target.value||null)}
          />
          <button
            className="btn primary"
            onClick={()=>{
              if(!text.trim()) return;
              logic.addTask(text, due);
              showToast("Task aggiunto!");
              setText(""); setDue(null);
            }}
          >Aggiungi</button>
        </div>
      </div>

      <ul className="task-list mt-4">
        {logic.state.tasks.map((t:any)=>
          <li key={t.id} className="task-item">
            <div className="task-left">
              <label className="checkbox">
                <input type="checkbox" checked={t.done} onChange={()=>logic.toggleTask(t.id)}/>
              </label>
              <div className={`text ${t.done?'done':''}`}>{t.text} {t.dueDate && <small>({t.dueDate})</small>}</div>
            </div>
            <div className="task-actions">
              <button className="icon-button" onClick={()=>{logic.removeTask(t.id); showToast("Task rimosso!")}}>✕</button>
            </div>
          </li>
        )}
      </ul>
    </div>
  );
}

/* -------------------- MYDAY -------------------- */
function MyDaySectionUI({ logic, showToast }: any){
  const [text,setText] = useState(""); 
  const [section,setSection] = useState<MyDaySection>("morning");
  return (
    <div className="section">
      <h2>MyDay</h2>
      <div className="grid-3">
        <div className="card">
          <select className="input" value={section} onChange={e=>setSection(e.target.value as MyDaySection)}>
            <option value="morning">Mattina</option>
            <option value="afternoon">Pomeriggio</option>
            <option value="evening">Sera</option>
          </select>
          <input className="input" placeholder="Nuovo elemento..." value={text} onChange={e=>setText(e.target.value)}/>
          <button className="btn primary" onClick={()=>{
            if(!text.trim()) return;
            logic.addMyDay(section,text);
            showToast("Elemento aggiunto!");
            setText("");
          }}>Aggiungi</button>
        </div>
      </div>
      <ul className="task-list mt-4">
        {logic.state.myday.map((m:any)=>
          <li key={m.id} className="task-item">
            <div className="task-left">
              <label className="checkbox"><input type="checkbox" checked={m.done} onChange={()=>logic.toggleMyDay(m.id)}/></label>
              <div className={`text ${m.done?'done':''}`}>{m.text} <small>{m.section}</small></div>
            </div>
            <div className="task-actions"><button className="icon-button" onClick={()=>{logic.removeMyDay(m.id); showToast("Elemento rimosso!")}}>✕</button></div>
          </li>
        )}
      </ul>
    </div>
  )
}

/* -------------------- EXPENSES -------------------- */
function ExpensesSection({logic,showToast}:any){
  const [amt,setAmt] = useState(""); const [note,setNote] = useState("");
  return (
    <div className="section">
      <h2>Spese</h2>
      <div className="grid-3">
        <div className="card">
          <input className="input" placeholder="Importo" type="number" value={amt} onChange={e=>setAmt(e.target.value)}/>
          <input className="input" placeholder="Nota" value={note} onChange={e=>setNote(e.target.value)}/>
          <button className="btn primary" onClick={()=>{
            if(!amt) return;
            logic.addExpense(Number(amt),note);
            showToast("Spesa aggiunta!");
            setAmt(""); setNote("");
          }}>Aggiungi</button>
        </div>
      </div>
      <ul className="task-list mt-4">
        {logic.state.expenses.map((e:any)=>
          <li key={e.id} className="task-item">
            <div className="task-left">
              <div className="text">{e.amount}€ {e.note}</div>
            </div>
            <div className="task-actions"><button className="icon-button" onClick={()=>{logic.removeExpense(e.id); showToast("Spesa rimossa!")}}>✕</button></div>
          </li>
        )}
      </ul>
    </div>
  )
}

/* -------------------- NOTES -------------------- */
function NotesSection({logic,showToast}:any){
  const [text,setText] = useState("");
  return (
    <div className="section">
      <h2>Note</h2>
      <div className="grid-3">
        <div className="card">
          <textarea className="input" placeholder="Scrivi nota..." value={text} onChange={e=>setText(e.target.value)}/>
          <button className="btn primary" onClick={()=>{
            if(!text.trim()) return;
            logic.saveNote(null,text);
            showToast("Nota salvata!");
            setText("");
          }}>Salva</button>
        </div>
      </div>
      <div className="mt-4 grid-2">
        {logic.state.notes.map((n:any)=>
          <div key={n.id} className="card note">
            <div>{n.text}</div>
            <small>{new Date(n.updatedAt).toLocaleString()}</small>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------- PAYMENTS -------------------- */
function PaymentsSection({logic,showToast}:any){
  const [label,setLabel]=useState(""); const [amt,setAmt]=useState(""); const [date,setDate]=useState(""); const [note,setNote]=useState("");
  return (
    <div className="section">
      <h2>Pagamenti</h2>
      <div className="grid-3">
        <div className="card">
          <input className="input" placeholder="Etichetta" value={label} onChange={e=>setLabel(e.target.value)}/>
          <input className="input" placeholder="Importo" type="number" value={amt} onChange={e=>setAmt(e.target.value)}/>
          <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
          <input className="input" placeholder="Nota" value={note} onChange={e=>setNote(e.target.value)}/>
          <button className="btn primary" onClick={()=>{
            if(!label||!date) return;
            logic.addPayment(label,date,Number(amt)||undefined,note);
            showToast("Pagamento aggiunto!");
            setLabel(""); setAmt(""); setDate(""); setNote("");
          }}>Aggiungi</button>
        </div>
      </div>
      <ul className="task-list mt-4">
        {logic.state.payments.map((p:any)=>
          <li key={p.id} className={`task-item ${!p.paid && daysBetween(p.dueDate)<=3?'payment-due':''}`}>
            <div className="task-left">
              <label className="checkbox"><input type="checkbox" checked={p.paid} onChange={()=>{logic.togglePaymentPaid(p.id); showToast(p.paid?"Pagato":"Non pagato");}}/></label>
              <div className={`text ${p.paid?'done':''}`}>{p.label} {p.amount && `(${p.amount}€)`} <small>{p.dueDate}</small></div>
            </div>
            <div className="task-actions"><button className="icon-button" onClick={()=>{logic.removePayment(p.id); showToast("Pagamento rimosso!")}}>✕</button></div>
          </li>
        )}
      </ul>
    </div>
  )
}
