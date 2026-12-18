import { useEffect, useState } from "react";
import { Menu, Check, X, Clock3 } from "lucide-react";
import client from "../../api/client";
import Card from "../../components/ui/Card";
import Sidebar from "../../components/layout/Sidebar";
import { adminNavItems } from "./navItems";

const PURPOSE_LABEL = {
  SUBSCRIPTION: "Subscription",
  SMS_CREDIT: "SMS Credit",
  STUDENT_FEE: "Student Fee",
};

function fmtDateTime(d) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function PendingPayments() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = () => {
    client
      .get("/api/payments/admin/pending/")
      .then((res) => setItems(res.data.results || res.data))
      .catch(() => setError("ডেটা লোড করা যায়নি।"));
  };

  useEffect(load, []);

  const act = async (tranId, action) => {
    setBusyId(tranId);
    try {
      await client.post(`/api/payments/admin/${tranId}/${action}/`);
      load();
    } catch (err) {
      alert(err.response?.data?.detail || "করা যায়নি।");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-page">
      <Sidebar
        items={adminNavItems}
        brand="Agami Admin"
        tagline="Platform Monitoring"
        mobileOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-3.5 backdrop-blur sm:px-5">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-ink-600 hover:bg-page lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="truncate text-sm font-bold text-ink-900">Pending Payments (bKash/Nagad)</span>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-3">
            {error && <p className="rounded-xl bg-err-bg px-4 py-3 text-sm text-err">{error}</p>}

            {items === null && !error ? (
              <p className="py-10 text-center text-sm text-ink-400">লোড হচ্ছে…</p>
            ) : items && items.length === 0 ? (
              <Card className="py-16 text-center">
                <Clock3 className="mx-auto mb-2 h-8 w-8 text-ink-300" />
                <p className="text-sm font-semibold text-ink-700">কোনো pending payment নেই</p>
                <p className="mt-1 text-xs text-ink-400">নতুন কেউ TrxID জমা দিলে এখানে দেখাবে।</p>
              </Card>
            ) : (
              items?.map((p) => (
                <Card key={p.tran_id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink-900">{p.teacher_name}</p>
                      <p className="truncate text-xs text-ink-400">{p.teacher_email}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600">
                      {PURPOSE_LABEL[p.purpose] || p.purpose}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-page p-3 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-[11px] text-ink-400">Amount</p>
                      <p className="font-bold text-ink-900">৳{Number(p.amount).toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-400">Method</p>
                      <p className="font-semibold text-ink-700">{p.submitted_method}</p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-[11px] text-ink-400">Transaction ID</p>
                      <p className="truncate font-semibold text-ink-700">{p.submitted_trx_id}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-400">জমা দিয়েছেন</p>
                      <p className="text-xs text-ink-600">{p.submitted_at ? fmtDateTime(p.submitted_at) : "—"}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={busyId === p.tran_id}
                      onClick={() => act(p.tran_id, "approve")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ok px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button
                      disabled={busyId === p.tran_id}
                      onClick={() => act(p.tran_id, "reject")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink-700 hover:bg-page disabled:opacity-50"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
