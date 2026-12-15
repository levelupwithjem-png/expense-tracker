"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { CATEGORIES, type Expense, type ExpenseInput } from "@/types/expense";
import { CATEGORY_META } from "@/lib/categories";
import { daysAgo, todayISO, toISODate } from "@/lib/dates";
import { centsToInput } from "@/lib/format";
import {
  MAX_DESCRIPTION,
  MIN_DATE,
  validateExpense,
  type ExpenseFormErrors,
  type ExpenseFormValues,
} from "@/lib/validation";

interface ExpenseFormProps {
  initial?: Expense | null;
  onSubmit: (data: ExpenseInput) => void | Promise<void>;
  onCancel: () => void;
}

export function ExpenseForm({ initial, onSubmit, onCancel }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() => ({
    amount: initial ? centsToInput(initial.amountCents) : "",
    date: initial?.date ?? todayISO(),
    category: initial?.category ?? "",
    description: initial?.description ?? "",
  }));
  const [touched, setTouched] = useState<Partial<Record<keyof ExpenseFormValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { errors } = validateExpense(values);
  const visibleError = (k: keyof ExpenseFormErrors) => (submitted || touched[k] ? errors[k] : undefined);

  const set = <K extends keyof ExpenseFormValues>(k: K, v: ExpenseFormValues[K]) => setValues((s) => ({ ...s, [k]: v }));
  const blur = (k: keyof ExpenseFormValues) => setTouched((t) => ({ ...t, [k]: true }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError(null);
    const result = validateExpense(values);
    if (!result.data) {
      const firstInvalid = (["amount", "date", "category", "description"] as const).find((k) => result.errors[k]);
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      await onSubmit(result.data);
    } catch {
      setSubmitError("Something went wrong while saving. Please try again.");
      setSaving(false);
    }
  }

  const quickDates = [
    { label: "Today", value: todayISO() },
    { label: "Yesterday", value: toISODate(daysAgo(1)) },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-5 px-6 py-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Amount */}
          <div>
            <label htmlFor="field-amount" className="label">
              Amount
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">$</span>
              <input
                id="field-amount"
                data-autofocus
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                value={values.amount}
                onChange={(e) => set("amount", e.target.value)}
                onBlur={() => {
                  blur("amount");
                  const { errors: errs } = validateExpense(values);
                  if (!errs.amount) {
                    const n = Number(values.amount.replace(/[$,\s]/g, ""));
                    if (!Number.isNaN(n)) set("amount", n.toFixed(2));
                  }
                }}
                aria-invalid={!!visibleError("amount")}
                aria-describedby={visibleError("amount") ? "err-amount" : undefined}
                className={`input pl-7 tabular-nums ${visibleError("amount") ? "input-error" : ""}`}
              />
            </div>
            <FieldError id="err-amount" message={visibleError("amount")} />
          </div>

          {/* Date */}
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="field-date" className="label">
                Date
              </label>
              <div className="flex gap-2">
                {quickDates.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => set("date", q.value)}
                    className={`text-xs font-medium ${values.date === q.value ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="field-date"
              type="date"
              min={MIN_DATE}
              max={todayISO()}
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              onBlur={() => blur("date")}
              aria-invalid={!!visibleError("date")}
              aria-describedby={visibleError("date") ? "err-date" : undefined}
              className={`input mt-1.5 ${visibleError("date") ? "input-error" : ""}`}
            />
            <FieldError id="err-date" message={visibleError("date")} />
          </div>
        </div>

        {/* Category */}
        <fieldset>
          <legend className="label">Category</legend>
          <div
            id="field-category"
            tabIndex={-1}
            role="radiogroup"
            aria-describedby={visibleError("category") ? "err-category" : undefined}
            className="mt-1.5 grid grid-cols-2 gap-2 outline-none sm:grid-cols-3"
          >
            {CATEGORIES.map((c) => {
              const { icon: Icon, color } = CATEGORY_META[c];
              const active = values.category === c;
              return (
                <label
                  key={c}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500 ${
                    active
                      ? "border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm"
                      : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={c}
                    checked={active}
                    onChange={() => {
                      set("category", c);
                      blur("category");
                    }}
                    className="sr-only"
                  />
                  <Icon className="h-4 w-4 shrink-0" style={{ color }} aria-hidden />
                  <span className="truncate">{c}</span>
                </label>
              );
            })}
          </div>
          <FieldError id="err-category" message={visibleError("category")} />
        </fieldset>

        {/* Description */}
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="field-description" className="label">
              Description
            </label>
            <span
              className={`text-xs tabular-nums ${values.description.length > MAX_DESCRIPTION ? "text-red-600" : "text-slate-400"}`}
            >
              {values.description.length}/{MAX_DESCRIPTION}
            </span>
          </div>
          <input
            id="field-description"
            placeholder="e.g. Weekly groceries"
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            onBlur={() => blur("description")}
            aria-invalid={!!visibleError("description")}
            aria-describedby={visibleError("description") ? "err-description" : undefined}
            className={`input mt-1.5 ${visibleError("description") ? "input-error" : ""}`}
          />
          <FieldError id="err-description" message={visibleError("description")} />
        </div>

        {submitError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary min-w-[8.5rem]">
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {saving ? "Saving…" : initial ? "Save changes" : "Add expense"}
        </button>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}
