// organizerLogic.ts
// Logica e tipi principali per DayFlow

// (Real React hook types are provided by @types/react installed in the project)
import { useState, useEffect } from "react";

export type ID = string;

export type Task = {
  id: ID;
  text: string;
  done: boolean;
  createdAt: number;
  dueDate?: string | null;
};

export type MyDaySection = "morning" | "afternoon" | "evening";

export type MyDayItem = {
  id: ID;
  section: MyDaySection;
  text: string;
  done: boolean;
};

export type Expense = {
  id: ID;
  amount: number;
  note?: string;
  date: string;
};

export type NoteItem = {
  id: ID;
  text: string;
  updatedAt: number;
};

export type PaymentMemo = {
  id: ID;
  label: string;
  amount?: number;
  dueDate: string;
  paid: boolean;
  note?: string;
};

export type Persist = {
  tasks: Task[];
  myday: MyDayItem[];
  expenses: Expense[];
  notes: NoteItem[];
  payments: PaymentMemo[];
};

// ---------------- Helpers ----------------
export const uid = () => Math.random().toString(36).slice(2, 9);

export const daysBetween = (aIso?: string, b = new Date()) => {
  if (!aIso) return Infinity;
  const a = new Date(aIso);
  return Math.ceil((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
};

export const isoDateToday = (d = new Date()) => d.toISOString().slice(0, 10);

// ---------------- Storage ----------------
const LS_KEY = "dayflow_data_v1";

const defaultPersist = (): Persist => ({
  tasks: [],
  myday: [],
  expenses: [],
  notes: [],
  payments: [],
});

export const loadData = (): Persist => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Persist) : defaultPersist();
  } catch {
    return defaultPersist();
  }
};

export const saveData = (data: Persist) => {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
};

// ---------------- Hook principale ----------------
export function useOrganizerLogic() {
  const [state, setState] = useState<Persist>(() => loadData());

  useEffect(() => {
    saveData(state);
  }, [state]);

  const update = (patch: Partial<Persist>) =>
    setState((prev: Persist) => ({ ...prev, ...patch }));

  // Tasks
  const addTask = (text: string, dueDate?: string | null) => {
    if (!text.trim()) return;
    update({
      tasks: [
        { id: uid(), text, done: false, createdAt: Date.now(), dueDate },
        ...state.tasks,
      ],
    });
  };

  const toggleTask = (id: ID) =>
    update({ tasks: state.tasks.map((t: Task) => (t.id === id ? { ...t, done: !t.done } : t)) });

  const removeTask = (id: ID) =>
    update({ tasks: state.tasks.filter((t: Task) => t.id !== id) });

  const editTask = (id: ID, newText: string, newDueDate?: string | null) => {
    update({
      tasks: state.tasks.map((t: Task) =>
        t.id === id ? { ...t, text: newText, dueDate: newDueDate } : t
      ),
    });
  };

  // MyDay
  const addMyDay = (section: MyDaySection, text: string) => {
    if (!text.trim()) return;
    update({
      myday: [{ id: uid(), section, text, done: false }, ...state.myday],
    });
  };

  const toggleMyDay = (id: ID) =>
    update({ myday: state.myday.map((m: MyDayItem) => (m.id === id ? { ...m, done: !m.done } : m)) });

  const removeMyDay = (id: ID) =>
    update({ myday: state.myday.filter((m: MyDayItem) => m.id !== id) });

  // Expenses
  const addExpense = (amount: number, note?: string) => {
    if (isNaN(amount) || amount <= 0) return;
    update({
      expenses: [
        { id: uid(), amount, note, date: isoDateToday() },
        ...state.expenses,
      ],
    });
  };

  const removeExpense = (id: ID) =>
    update({ expenses: state.expenses.filter((e: Expense) => e.id !== id) });

  // Notes
  const saveNote = (id: ID | null, text: string) => {
    if (id) {
      update({
        notes: state.notes.map((n: NoteItem) =>
          n.id === id ? { ...n, text, updatedAt: Date.now() } : n
        ),
      });
    } else {
      update({
        notes: [{ id: uid(), text, updatedAt: Date.now() }, ...state.notes],
      });
    }
  };

  const editNote = (id: ID, newText: string) => {
    update({
      notes: state.notes.map((n: NoteItem) => (n.id === id ? { ...n, text: newText, updatedAt: Date.now() } : n)),
    });
  };

  const removeNote = (id: ID) =>
    update({ notes: state.notes.filter((n: NoteItem) => n.id !== id) });

  // Payments
  const addPayment = (label: string, dueDate: string, amount?: number, note?: string) => {
    if (!label || !dueDate) return;
    update({
      payments: [
        { id: uid(), label, dueDate, amount, note, paid: false },
        ...state.payments,
      ],
    });
  };

  const togglePaymentPaid = (id: ID) =>
    update({
      payments: state.payments.map((p: PaymentMemo) =>
        p.id === id ? { ...p, paid: !p.paid } : p
      ),
    });

  const removePayment = (id: ID) =>
    update({ payments: state.payments.filter((p: PaymentMemo) => p.id !== id) });

  return {
    state,
    addTask,
    toggleTask,
    removeTask,
    editTask,
    addMyDay,
    toggleMyDay,
    removeMyDay,
    addExpense,
    removeExpense,
    saveNote,
    editNote,
    removeNote,
    addPayment,
    togglePaymentPaid,
    removePayment,
  };
}
