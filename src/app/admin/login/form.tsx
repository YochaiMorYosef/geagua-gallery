"use client";
import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="mt-7 space-y-4">
      <input type="hidden" name="next" value={next ?? "/admin"} />
      <label className="block">
        <span className="block text-[14px] mb-1.5">שם משתמש</span>
        <input name="username" autoComplete="username" required className="field-input" dir="ltr" />
      </label>
      <label className="block">
        <span className="block text-[14px] mb-1.5">סיסמה</span>
        <input name="password" type="password" autoComplete="current-password" required className="field-input" dir="ltr" />
      </label>
      {state?.error && <p className="text-warn text-[14px]" role="alert">{state.error}</p>}
      <button disabled={pending} className="w-full h-12 rounded-md bg-soil text-stone font-medium disabled:opacity-60">{pending ? "נכנס…" : "כניסה"}</button>
    </form>
  );
}
