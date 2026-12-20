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
        <input name="username" autoComplete="username" required className="adm-input" dir="ltr" />
      </label>
      <label className="block">
        <span className="block text-[14px] mb-1.5">סיסמה</span>
        <input name="password" type="password" autoComplete="current-password" required className="adm-input" dir="ltr" />
      </label>
      {state?.error && <p className="text-[#b42a3e] text-[14px]" role="alert">{state.error}</p>}
      <button disabled={pending} className="adm-btn w-full !h-12">{pending ? "נכנס…" : "כניסה"}</button>
    </form>
  );
}
