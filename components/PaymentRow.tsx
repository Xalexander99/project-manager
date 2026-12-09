"use client";
import { useState, useRef, useEffect } from "react";
import type { Payment, PaymentStatus } from "@/lib/data";
import { useRouter } from "next/navigation";
import { Check, Clock, RefreshCw, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

const typeLabel: Record<string, string> = {
  installment: "Cuota",
  "one-time": "Pago único",
  maintenance: "Mensual",
};

export function PaymentRow({ payment }: { payment: Payment }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editAmount, setEditAmount] = useState(String(payment.amount));
  const [editDate, setEditDate] = useState(payment.due_date);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isPaid = payment.status === "paid";
  const isMaintenance = payment.type === "maintenance";

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  // Focus input when editing starts
  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const toggle = async () => {
    setLoading(true);
    const newStatus: PaymentStatus = isPaid ? "pending" : "paid";
    await fetch(`/api/payments/${payment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, paid_date: newStatus === "paid" ? new Date().toISOString().split("T")[0] : null }),
    });
    setLoading(false);
    router.refresh();
  };

  const saveAmount = async () => {
    const val = Number(editAmount);
    const dateChanged = editDate !== payment.due_date && /^\d{4}-\d{2}-\d{2}$/.test(editDate);
    if (!val || val <= 0) { setEditing(false); return; }
    setLoading(true);
    if (val !== payment.amount) {
      await fetch(`/api/payments/${payment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: val }),
      });
    }
    if (dateChanged) {
      await fetch(`/api/payments/${payment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ due_date: editDate }),
      });
    }
    setLoading(false);
    setEditing(false);
    router.refresh();
  };

  const deletePayment = async () => {
    setLoading(true);
    await fetch(`/api/payments/${payment.id}`, { method: "DELETE" });
    setLoading(false);
    setConfirmDelete(false);
    router.refresh();
  };

  return (
    <>
      <div
        className="flex items-center gap-4 py-3 px-4 rounded-xl transition-all"
        style={{
          background: "var(--s1)",
          border: `1px solid ${isPaid ? "var(--b0)" : "var(--b1)"}`,
          opacity: isPaid ? 0.65 : 1,
        }}
      >
        {/* Status icon */}
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: isPaid ? "var(--green-bg)" : isMaintenance ? "var(--violet-bg)" : "var(--amber-bg)",
            color: isPaid ? "var(--green)" : isMaintenance ? "var(--violet)" : "var(--amber)",
          }}
        >
          {isPaid
            ? <Check size={14} strokeWidth={2.5} />
            : isMaintenance
            ? <RefreshCw size={13} strokeWidth={2} />
            : <Clock size={14} strokeWidth={2} />}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p
              className="text-sm font-medium"
              style={{ color: "var(--t1)", textDecoration: isPaid ? "line-through" : "none" }}
            >
              {payment.label}
            </p>
            {isMaintenance && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-md font-medium flex-shrink-0"
                style={{ background: "var(--violet-bg)", color: "var(--violet)" }}
              >
                ↻ mensual
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: "var(--t3)" }}>
            {typeLabel[payment.type]} · vence {payment.due_date}
          </p>
        </div>

        {/* Amount + date — inline edit */}
        {editing ? (
          <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
            <input
              type="date"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
              className="text-xs rounded-lg px-2 py-1 outline-none"
              style={{
                background: "var(--s2)", border: "1px solid var(--b1)",
                color: "var(--t1)"
              }}
            />
            <span className="text-sm font-medium" style={{ color: "var(--t3)" }}>S/</span>
            <input
              ref={inputRef}
              type="number"
              value={editAmount}
              onChange={e => setEditAmount(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") saveAmount(); if (e.key === "Escape") setEditing(false); }}
              className="num text-base font-semibold w-20 rounded-lg px-2 py-1 outline-none"
              style={{
                background: "var(--s2)", border: "1px solid var(--violet)",
                color: "var(--t1)", textAlign: "right"
              }}
            />
            <button
              onClick={saveAmount}
              disabled={loading}
              className="text-xs px-2 py-1 rounded-lg font-semibold"
              style={{ background: "var(--violet)", color: "#fff" }}
            >
              {loading ? "…" : "OK"}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="text-xs px-2 py-1 rounded-lg"
              style={{ background: "var(--s2)", color: "var(--t3)", border: "1px solid var(--b1)" }}
            >
              ✕
            </button>
          </div>
        ) : (
          <p
            className="num text-base font-semibold flex-shrink-0"
            style={{ color: isPaid ? "var(--green)" : isMaintenance ? "var(--violet)" : "var(--amber)" }}
          >
            S/ {payment.amount}
          </p>
        )}

        {/* Toggle button */}
        {!editing && (
          <button
            onClick={toggle}
            disabled={loading}
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-40"
            style={{
              background: isPaid ? "var(--s2)" : "var(--violet)",
              color: isPaid ? "var(--t3)" : "#fff",
              border: isPaid ? "1px solid var(--b1)" : "none",
            }}
          >
            {loading ? "…" : isPaid ? "Deshacer" : "Registrar cobro"}
          </button>
        )}

        {/* More menu */}
        {!editing && (
          <div className="relative flex-shrink-0" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              style={{
                background: menuOpen ? "var(--s2)" : "transparent",
                color: "var(--t3)",
                border: "1px solid transparent"
              }}
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 top-9 z-50 rounded-xl overflow-hidden"
                style={{
                  background: "var(--s1)", border: "1px solid var(--b1)",
                  boxShadow: "var(--shadow-md)", minWidth: "160px"
                }}
              >
                <button
                  onClick={() => { setEditing(true); setMenuOpen(false); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-left transition-colors hover:bg-[var(--s2)]"
                  style={{ color: "var(--t1)" }}
                >
                  <Pencil size={13} style={{ color: "var(--t3)" }} />
                  Editar monto
                </button>
                {isMaintenance && (
                  <button
                    onClick={() => { setConfirmDelete(true); setMenuOpen(false); }}
                    className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-left transition-colors hover:bg-[var(--red-bg)]"
                    style={{ color: "var(--red)" }}
                  >
                    <Trash2 size={13} />
                    Eliminar
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete confirm dialog */}
      {confirmDelete && (
        <div
          className="rounded-xl px-4 py-3 flex items-center justify-between gap-4"
          style={{ background: "var(--red-bg)", border: "1px solid var(--red)" }}
        >
          <p className="text-sm" style={{ color: "var(--t1)" }}>
            ¿Eliminar <strong>{payment.label}</strong>?
          </p>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={deletePayment}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold"
              style={{ background: "var(--red)", color: "#fff" }}
            >
              {loading ? "…" : "Eliminar"}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{ background: "var(--s1)", color: "var(--t2)", border: "1px solid var(--b1)" }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
