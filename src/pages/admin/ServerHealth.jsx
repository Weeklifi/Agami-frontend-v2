import { useCallback, useEffect, useRef, useState } from "react";
import {
  Menu, RefreshCw, Database, Server, Cpu, CheckCircle2, XCircle,
  AlertTriangle, Trash2, ChevronDown,
} from "lucide-react";
import client from "../../api/client";
import Card from "../../components/ui/Card";
import Sidebar from "../../components/layout/Sidebar";
import { adminNavItems } from "./navItems";

const POLL_MS = 10000;

const CHECK_META = {
  database: { label: "Database", sub: "Neon PostgreSQL", icon: Database },
  redis: { label: "Redis", sub: "Cache + Broker", icon: Server },
  celery: { label: "Celery", sub: "Background Worker", icon: Cpu },
};

function fmtTime(d) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
}

function StatusDot({ ok }) {
  return (
    <span className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? "bg-ok" : "bg-err"}`} />
  );
}

function CheckCard({ metaKey, data }) {
  const meta = CHECK_META[metaKey];
  const ok = data?.ok;
  const Icon = meta.icon;
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${ok ? "bg-ok-bg text-ok" : "bg-err-bg text-err"}`}>
          <Icon className="h-4.5 w-4.5" />
        </span>
        {ok ? (
          <CheckCircle2 className="h-5 w-5 text-ok" />
        ) : (
          <XCircle className="h-5 w-5 text-err" />
        )}
      </div>
      <p className="mt-2.5 text-sm font-bold text-ink-900">{meta.label}</p>
      <p className="text-[11px] text-ink-400">{meta.sub}</p>
      <div className="mt-2 flex items-center gap-1.5 text-xs">
        <StatusDot ok={ok} />
        <span className={ok ? "font-semibold text-ok" : "font-semibold text-err"}>
          {ok ? "Up" : "Down"}
        </span>
        {data?.ms != null && <span className="text-ink-400">· {data.ms}ms</span>}
        {metaKey === "celery" && ok && data?.workers != null && (
          <span className="text-ink-400">· {data.workers} worker</span>
        )}
      </div>
      {data?.error && <p className="mt-1.5 truncate text-[11px] text-err" title={data.error}>{data.error}</p>}
    </Card>
  );
}

function ErrorRow({ err }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left"
      >
        <span className="mt-0.5 shrink-0 rounded-md bg-err-bg px-1.5 py-0.5 text-[10px] font-bold text-err">
          {err.level}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink-900">{err.message}</p>
          <p className="text-[11px] text-ink-400">
            {err.method} {err.path} {err.status_code ? `· ${err.status_code}` : ""} · {fmtTime(err.created_at)}
          </p>
        </div>
        {err.traceback && (
          <ChevronDown className={`h-4 w-4 shrink-0 text-ink-400 transition-transform ${open ? "rotate-180" : ""}`} />
        )}
      </button>
      {open && err.traceback && (
        <pre className="overflow-x-auto border-t border-line bg-page px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-700">
          {err.traceback}
        </pre>
      )}
    </div>
  );
}

export default function ServerHealth() {
  const [health, setHealth] = useState(null);
  const [reachable, setReachable] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);
  const [logs, setLogs] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const timer = useRef(null);

  const poll = useCallback(() => {
    client
      .get("/api/health/", { timeout: 8000 })
      .then((res) => { setHealth(res.data); setReachable(true); })
      .catch((err) => {
        // 503 = app উঠে আছে কিন্তু কোনো check fail — তবু data আছে
        if (err.response?.data?.checks) { setHealth(err.response.data); setReachable(true); }
        else { setReachable(false); }
      })
      .finally(() => setLastChecked(new Date()));
  }, []);

  const loadLogs = useCallback(() => {
    client
      .get("/api/monitoring/errors/")
      .then((res) => setLogs(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    poll();
    loadLogs();
    timer.current = setInterval(() => { poll(); loadLogs(); }, POLL_MS);
    return () => clearInterval(timer.current);
  }, [poll, loadLogs]);

  const clearLogs = async () => {
    if (!confirm("সব error log মুছে ফেলতে চান?")) return;
    setClearing(true);
    try {
      await client.delete("/api/monitoring/errors/");
      loadLogs();
    } finally {
      setClearing(false);
    }
  };

  const overall = !reachable
    ? { label: "Backend Unreachable", cls: "border-err/30 bg-err-bg text-err", icon: XCircle }
    : health?.status === "healthy"
    ? { label: "All Systems Operational", cls: "border-ok/30 bg-ok-bg text-ok", icon: CheckCircle2 }
    : { label: "Degraded — কিছু service down", cls: "border-warn/30 bg-warn-bg text-warn", icon: AlertTriangle };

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
          <span className="flex-1 truncate text-sm font-bold text-ink-900">Server Health</span>
          <button
            onClick={() => { poll(); loadLogs(); }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-ink-600 hover:bg-page"
            aria-label="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-4xl space-y-5">
            <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3.5 ${overall.cls}`}>
              <div className="flex items-center gap-2.5">
                <overall.icon className="h-5 w-5" />
                <span className="text-sm font-bold">{overall.label}</span>
              </div>
              {lastChecked && (
                <span className="flex items-center gap-1.5 text-xs opacity-80">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
                  </span>
                  Last checked {fmtTime(lastChecked)}
                </span>
              )}
            </div>

            {reachable && health?.checks ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <CheckCard metaKey="database" data={health.checks.database} />
                <CheckCard metaKey="redis" data={health.checks.redis} />
                <CheckCard metaKey="celery" data={health.checks.celery} />
              </div>
            ) : !reachable ? (
              <Card className="border-2 border-dashed border-err/30 py-12 text-center">
                <XCircle className="mx-auto mb-2 h-8 w-8 text-err" />
                <p className="text-sm font-bold text-ink-900">Backend-এ পৌঁছানো যাচ্ছে না</p>
                <p className="mt-1 text-xs text-ink-400">
                  API server down, অথবা network সমস্যা। প্রতি {POLL_MS / 1000}s-এ আবার চেষ্টা করছে…
                </p>
              </Card>
            ) : (
              <p className="py-10 text-center text-sm text-ink-400">লোড হচ্ছে…</p>
            )}

            <Card className="p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-ink-900">Recent Errors</h2>
                  {logs?.count_24h > 0 && (
                    <span className="rounded-full bg-err px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {logs.count_24h} in 24h
                    </span>
                  )}
                </div>
                {logs?.errors?.length > 0 && (
                  <button
                    onClick={clearLogs}
                    disabled={clearing}
                    className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:bg-page disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear
                  </button>
                )}
              </div>

              {logs === null ? (
                <p className="py-6 text-center text-sm text-ink-400">লোড হচ্ছে…</p>
              ) : logs.errors.length === 0 ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-7 w-7 text-ok" />
                  <p className="text-sm font-semibold text-ink-700">গত ৭ দিনে কোনো error নেই</p>
                  <p className="mt-1 text-xs text-ink-400">সব ঠিকঠাক চলছে।</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {logs.errors.map((e) => <ErrorRow key={e.id} err={e} />)}
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
