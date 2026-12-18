import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Copy, Check, Send, Clock3, ShieldCheck } from "lucide-react";
import client from "../../api/client";
import AppShell from "../../components/layout/AppShell";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { teacherNavItems } from "./navItems";

const METHODS = [
  ["BKASH", "bKash"],
  ["NAGAD", "Nagad"],
  ["BANK", "Bank"],
  ["OTHER", "Other"],
];

function NumberRow({ label, number }) {
  const [copied, setCopied] = useState(false);
  if (!number) return null;

  const copy = () => {
    navigator.clipboard.writeText(number).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="flex items-center justify-between rounded-xl border border-line bg-page px-3.5 py-2.5">
      <div>
        <p className="text-xs text-ink-500">{label}</p>
        <p className="text-base font-bold tracking-wide text-ink-900">{number}</p>
      </div>
      <button
        onClick={copy}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-ink-600 hover:bg-surface"
      >
        {copied ? <Check className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function ManualPayment() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  const { tran_id, amount, bkash_number, nagad_number, label } = state;

  const [method, setMethod] = useState("BKASH");
  const [trxId, setTrxId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!tran_id) {
    return (
      <AppShell navItems={teacherNavItems} title="Payment">
        <Card className="mx-auto max-w-md text-center">
          <p className="text-sm text-ink-500">কোনো payment session পাওয়া যায়নি।</p>
          <Button className="mt-3" onClick={() => navigate("/teacher/plans")}>ফিরে যান</Button>
        </Card>
      </AppShell>
    );
  }

  const submit = async () => {
    if (!trxId.trim()) {
      setError("Transaction ID লিখুন।");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await client.post(`/api/payments/manual/${tran_id}/submit/`, {
        trx_id: trxId.trim(),
        method,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.detail || "জমা দেওয়া যায়নি।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell navItems={teacherNavItems} title="Payment">
      <div className="mx-auto max-w-md space-y-4">
        {submitted ? (
          <Card className="space-y-3 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Clock3 className="h-7 w-7" />
            </div>
            <h2 className="text-base font-bold text-ink-900">জমা হয়েছে, verify হওয়ার অপেক্ষায়</h2>
            <p className="text-sm text-ink-500">
              আপনার Transaction ID যাচাই করে কিছুক্ষণের মধ্যে অ্যাকাউন্ট activate করে দেওয়া হবে।
            </p>
            <Button className="w-full" onClick={() => navigate("/teacher")}>Dashboard-এ ফিরুন</Button>
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <h2 className="text-base font-bold text-ink-900">{label || "Payment"}</h2>
              <div className="flex items-center justify-between rounded-xl bg-brand-50 px-3.5 py-2.5">
                <span className="text-sm text-brand-700">পরিশোধ করতে হবে</span>
                <span className="text-xl font-extrabold text-brand-700">৳{Math.round(amount)}</span>
              </div>

              <p className="text-sm text-ink-600">
                নিচের bKash/Nagad নম্বরে <span className="font-semibold">Send Money</span> করে, Transaction ID ফর্মে বসান।
              </p>

              <NumberRow label="bKash (Personal)" number={bkash_number} />
              <NumberRow label="Nagad (Personal)" number={nagad_number} />

              {!bkash_number && !nagad_number && (
                <p className="rounded-lg bg-warn-bg px-3 py-2 text-xs text-warn">
                  এখনো কোনো bKash/Nagad নম্বর সেট করা হয়নি। অনুগ্রহ করে সরাসরি যোগাযোগ করুন।
                </p>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-900">Transaction ID জমা দিন</h2>

              <div className="flex flex-wrap gap-1.5">
                {METHODS.map(([value, l]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMethod(value)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      method === value
                        ? "border-brand-600 bg-brand-50 text-brand-600"
                        : "border-line text-ink-600"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <input
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="Transaction ID"
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />

              {error && <p className="text-xs text-err">{error}</p>}

              <Button loading={busy} onClick={submit} className="w-full">
                <Send className="h-4 w-4" /> জমা দিন
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Admin verify করার পর অ্যাকাউন্ট activate হবে
              </p>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
