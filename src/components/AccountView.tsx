"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/types";

export default function AccountView() {
  const t = useTranslations("account");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;

      if (!data.user?.email) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email);
      const { data: orderRows } = await supabase
        .from("orders")
        .select("*")
        .eq("email", data.user.email)
        .order("created_at", { ascending: false });

      if (!cancelled) {
        setOrders((orderRows as Order[]) ?? []);
        setChecking(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (checking) {
    return <div className="container-page py-16" />;
  }

  return (
    <div className="container-page max-w-2xl py-14">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("heading")}</h1>
          <p className="mt-1 text-sm text-slate-500">{email}</p>
        </div>
        <button type="button" onClick={handleSignOut} className="btn-secondary">
          {t("signOut")}
        </button>
      </div>

      <h2 className="mt-10 text-lg font-bold text-slate-900">{t("ordersHeading")}</h2>

      {!orders || orders.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{t("noOrders")}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((order) => (
            <li key={order.order_number}>
              <Link
                href={`/${order.order_number}`}
                className="card flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono font-semibold text-slate-900">{order.order_number}</p>
                  <p className="text-sm text-slate-500">
                    {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                      new Date(order.created_at)
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {new Intl.NumberFormat(locale, {
                      style: "currency",
                      currency: order.currency.toUpperCase(),
                    }).format(order.amount_total / 100)}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {t(`status.${order.status}`)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
