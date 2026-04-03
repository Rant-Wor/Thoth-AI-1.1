"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Lock, Save, Edit3, Database, Eye, EyeOff,
  Plus, X, ChevronDown, ChevronUp, Trash2, Check, Key,
  AlertCircle, RefreshCw, Sparkles,
} from "lucide-react";
import {
  FIXED_DATABASES, DatabaseConfig, CUSTOM_DB_THEMES,
  loadCustomDatabases, saveCustomDatabases, generateSlug,
  loadAdminOverrides, saveAdminOverrides, AdminOverride,
  getAdminPassword, setAdminPassword,
} from "@/lib/databases";

/* ================================================================
   TYPES
================================================================ */
interface AdminDB extends DatabaseConfig {
  override?: AdminOverride;
  isExpanded?: boolean;
}

const EMOJI_OPTIONS = ["⚙️","📅","📋","🗓️","✨","💼","📊","🔬","🎯","📚","🏢","💡","🔐","📡","🌐","🤖","📝","🗂️","💬","🔧"];

/* ================================================================
   HELPERS
================================================================ */
function buildAdminDBs(): AdminDB[] {
  const overrides = loadAdminOverrides();
  return FIXED_DATABASES.map((db) => ({
    ...db,
    override: overrides.find((o) => o.id === db.id) || { id: db.id },
    isExpanded: false,
  }));
}

/* ================================================================
   MAIN COMPONENT
================================================================ */
export default function AdminPage() {
  const router = useRouter();

  // Auth
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState("");

  // Tabs
  const [tab, setTab] = useState<"databases" | "add" | "password">("databases");

  // Fixed DB management
  const [fixedDBs, setFixedDBs] = useState<AdminDB[]>([]);

  // Custom DB management
  const [customDBs, setCustomDBs] = useState<DatabaseConfig[]>([]);

  // Password change
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurPw, setShowCurPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwChangeMsg, setPwChangeMsg] = useState("");
  const [pwChangeErr, setPwChangeErr] = useState("");

  // New DB form
  const [newDB, setNewDB] = useState<Partial<DatabaseConfig>>({
    nameTh: "", name: "", descriptionTh: "", description: "",
    icon: "🤖", systemPrompt: "", exampleQuestions: ["", "", ""],
  });
  const [newDBErr, setNewDBErr] = useState("");
  const [newDBSuccess, setNewDBSuccess] = useState("");

  // Save feedback
  const [saveMsg, setSaveMsg] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("czs-ai-settings");
      if (raw) {
        const s = JSON.parse(raw);
        document.documentElement.setAttribute("data-theme", s.darkMode ? "dark" : "light");
      }
    } catch { /* ignore */ }
    setMounted(true);
  }, []);

  const handleLogin = () => {
    if (pwInput === getAdminPassword()) {
      setAuthed(true);
      setPwError("");
      setFixedDBs(buildAdminDBs());
      setCustomDBs(loadCustomDatabases());
    } else {
      setPwError("รหัสผ่านไม่ถูกต้อง");
      setTimeout(() => setPwError(""), 3000);
    }
  };

  /* ─── Save fixed-DB overrides ─── */
  const handleSaveFixed = useCallback(() => {
    const overrides: AdminOverride[] = fixedDBs.map((db) => ({
      id: db.id,
      customSystemPrompt: db.override?.customSystemPrompt || "",
      exampleQuestions: db.override?.exampleQuestions ?? db.exampleQuestions,
      notes: db.override?.notes || "",
    }));
    saveAdminOverrides(overrides);
    setSaveMsg("บันทึกสำเร็จ!");
    setTimeout(() => setSaveMsg(""), 2500);
  }, [fixedDBs]);

  /* ─── Update fixed DB field ─── */
  const updateFixed = (id: string, field: keyof AdminOverride, value: string | string[]) => {
    setFixedDBs((prev) =>
      prev.map((db) =>
        db.id === id
          ? { ...db, override: { ...(db.override || { id }), [field]: value } }
          : db
      )
    );
  };

  /* ─── Delete custom DB ─── */
  const deleteCustomDB = (id: string) => {
    const updated = customDBs.filter((d) => d.id !== id);
    setCustomDBs(updated);
    saveCustomDatabases(updated);
    setSaveMsg("ลบฐานข้อมูลแล้ว");
    setTimeout(() => setSaveMsg(""), 2000);
  };

  /* ─── Add new DB ─── */
  const handleAddDB = () => {
    if (!newDB.nameTh?.trim()) { setNewDBErr("กรุณาใส่ชื่อฐานข้อมูล"); return; }
    if (!newDB.systemPrompt?.trim()) { setNewDBErr("กรุณาใส่ System Prompt"); return; }

    const themeIdx = customDBs.length % CUSTOM_DB_THEMES.length;
    const theme = CUSTOM_DB_THEMES[themeIdx];
    const slug = generateSlug(newDB.nameTh || "") + "-" + Date.now().toString(36);
    const id = "custom-" + Date.now().toString(36);

    const db: DatabaseConfig = {
      id,
      slug,
      name: newDB.name || newDB.nameTh || "",
      nameTh: newDB.nameTh || "",
      description: newDB.description || newDB.descriptionTh || "",
      descriptionTh: newDB.descriptionTh || "",
      icon: newDB.icon || "🤖",
      pageClass: theme.pageClass,
      accentColor: theme.accentColor,
      bgGradient: theme.bgGradient,
      systemPrompt: newDB.systemPrompt || "",
      exampleQuestions: (newDB.exampleQuestions || []).filter((q) => q.trim()),
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    const updated = [...customDBs, db];
    setCustomDBs(updated);
    saveCustomDatabases(updated);

    setNewDB({ nameTh: "", name: "", descriptionTh: "", description: "", icon: "🤖", systemPrompt: "", exampleQuestions: ["", "", ""] });
    setNewDBErr("");
    setNewDBSuccess(`เพิ่ม "${db.nameTh}" สำเร็จ!`);
    setTimeout(() => { setNewDBSuccess(""); setTab("databases"); }, 2000);
  };

  /* ─── Change password ─── */
  const handleChangePassword = () => {
    if (!curPw) { setPwChangeErr("กรุณาใส่รหัสผ่านปัจจุบัน"); return; }
    if (curPw !== getAdminPassword()) { setPwChangeErr("รหัสผ่านปัจจุบันไม่ถูกต้อง"); return; }
    if (!newPw || newPw.length < 6) { setPwChangeErr("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร"); return; }
    if (newPw !== confirmPw) { setPwChangeErr("รหัสผ่านใหม่ไม่ตรงกัน"); return; }
    setAdminPassword(newPw);
    setCurPw(""); setNewPw(""); setConfirmPw("");
    setPwChangeErr("");
    setPwChangeMsg("เปลี่ยนรหัสผ่านสำเร็จ!");
    setTimeout(() => setPwChangeMsg(""), 3000);
  };

  if (!mounted) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-main)" }}>
      <div className="spinner" />
    </div>
  );

  /* ================================================================
     LOGIN SCREEN
  ================================================================ */
  if (!authed) {
    return (
      <div className="page-admin" style={{ minHeight: "100vh", background: "var(--bg-main)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 20, padding: "40px 36px", maxWidth: 400, width: "100%", boxShadow: "0 16px 48px rgba(0,0,0,0.12)", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg, #6C7038, #484E20)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>🛡️</div>
          <h1 style={{ fontFamily: "var(--font-english)", fontSize: 24, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>Staff Admin</h1>
          <p style={{ fontFamily: "var(--font-thai)", fontSize: 14, color: "var(--text-muted)", marginBottom: 28 }}>เฉพาะเจ้าหน้าที่เท่านั้น · Authorized Staff Only</p>
          <div style={{ position: "relative", marginBottom: 12 }}>
            <input type={showPw ? "text" : "password"} className="text-input" placeholder="รหัสผ่าน Staff" value={pwInput}
              onChange={(e) => setPwInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              style={{ paddingRight: 44 }} autoFocus />
            <button onClick={() => setShowPw((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {pwError && <p style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-rust)", marginBottom: 8 }}>⚠️ {pwError}</p>}
          <button className="btn-save" onClick={handleLogin} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Lock size={16} /> เข้าสู่ระบบ Admin
          </button>
          <button onClick={() => router.push("/")} style={{ marginTop: 16, background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%" }}>
            <ArrowLeft size={14} /> กลับหน้าหลัก
          </button>
        </div>
      </div>
    );
  }

  /* ================================================================
     ADMIN DASHBOARD
  ================================================================ */
  const TAB_STYLE = (active: boolean) => ({
    padding: "10px 20px", borderRadius: 10, border: "none", cursor: "pointer",
    fontFamily: "var(--font-thai)" as const, fontSize: 14, fontWeight: active ? 600 : 400,
    background: active ? "var(--bg-button-primary)" : "transparent",
    color: active ? "white" : "var(--text-secondary)",
    transition: "all 0.15s",
  });

  return (
    <div className="page-admin" style={{ minHeight: "100vh", background: "var(--bg-main)" }}>

      {/* ── TOP BAR ── */}
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 28px", background: "var(--bg-sidebar)", borderBottom: "1px solid var(--border-light)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => router.push("/")} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontFamily: "var(--font-thai)", fontSize: 13 }}>
            <ArrowLeft size={16} /> กลับ
          </button>
          <div style={{ width: 1, height: 20, background: "var(--border-light)" }} />
          <span style={{ fontSize: 20 }}>🛡️</span>
          <div>
            <div style={{ fontFamily: "var(--font-english)", fontSize: 17, fontWeight: 700, color: "var(--text-primary)" }}>Staff Admin Panel</div>
            <div style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)" }}>Thoth AI by INT · จัดการฐานข้อมูลและ AI Prompt</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {saveMsg && (
            <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "rgba(74,120,64,0.15)", borderRadius: 8, fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-sage)" }}>
              <Check size={14} /> {saveMsg}
            </span>
          )}
          {tab === "databases" && (
            <button className="btn-save" onClick={handleSaveFixed} style={{ width: "auto", padding: "8px 20px", display: "flex", alignItems: "center", gap: 6 }}>
              <Save size={15} /> บันทึกทั้งหมด
            </button>
          )}
          <button onClick={() => setAuthed(false)} style={{ padding: "8px 14px", background: "none", border: "1.5px solid var(--border-light)", borderRadius: 8, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--text-secondary)" }}>
            ออกจากระบบ
          </button>
        </div>
      </header>

      {/* ── CONTENT ── */}
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>

        {/* Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "ฐานข้อมูลทั้งหมด", value: FIXED_DATABASES.length + customDBs.length, icon: "🗄️" },
            { label: "ฐานข้อมูลที่สร้างเอง", value: customDBs.length, icon: "✏️" },
            { label: "พร้อมใช้งาน", value: FIXED_DATABASES.length + customDBs.length, icon: "✅" },
          ].map((s, i) => (
            <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 26 }}>{s.icon}</span>
              <div>
                <div style={{ fontFamily: "var(--font-english)", fontSize: 24, fontWeight: 700, color: "var(--text-primary)" }}>{s.value}</div>
                <div style={{ fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-muted)" }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 24, background: "var(--bg-card)", padding: 6, borderRadius: 14, border: "1px solid var(--border-light)", width: "fit-content" }}>
          <button style={TAB_STYLE(tab === "databases")} onClick={() => setTab("databases")}><Database size={14} style={{ display: "inline", marginRight: 6 }} />จัดการฐานข้อมูล</button>
          <button style={TAB_STYLE(tab === "add")} onClick={() => setTab("add")}><Plus size={14} style={{ display: "inline", marginRight: 6 }} />เพิ่มฐานข้อมูลใหม่</button>
          <button style={TAB_STYLE(tab === "password")} onClick={() => setTab("password")}><Key size={14} style={{ display: "inline", marginRight: 6 }} />เปลี่ยนรหัสผ่าน</button>
        </div>

        {/* ══════════════════════════════════════════
            TAB 1: MANAGE DATABASES
        ══════════════════════════════════════════ */}
        {tab === "databases" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Fixed DBs */}
            <div>
              <div style={{ fontFamily: "var(--font-english)", fontSize: 15, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                📌 ฐานข้อมูลหลัก (Fixed)
                <span style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)", fontWeight: 400 }}>แก้ไข Prompt ได้ แต่ไม่สามารถลบได้</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {fixedDBs.map((db) => (
                  <FixedDBCard key={db.id} db={db} onUpdate={updateFixed} onToggle={(id) => setFixedDBs((p) => p.map((d) => d.id === id ? { ...d, isExpanded: !d.isExpanded } : d))} onPreview={() => router.push(`/chat/${db.slug}`)} />
                ))}
              </div>
            </div>

            {/* Custom DBs */}
            <div>
              <div style={{ fontFamily: "var(--font-english)", fontSize: 15, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                ✨ ฐานข้อมูลที่สร้างเอง (Custom)
                {customDBs.length === 0 && <span style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)", fontWeight: 400 }}>ยังไม่มี · กด "เพิ่มฐานข้อมูลใหม่" เพื่อสร้าง</span>}
              </div>
              {customDBs.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {customDBs.map((db) => (
                    <CustomDBCard key={db.id} db={db} onDelete={deleteCustomDB} onPreview={() => router.push(`/chat/${db.slug}`)} />
                  ))}
                </div>
              ) : (
                <div style={{ background: "var(--bg-card)", border: "2px dashed var(--border-light)", borderRadius: 14, padding: "28px", textAlign: "center" }}>
                  <Sparkles size={28} style={{ color: "var(--text-muted)", margin: "0 auto 10px" }} />
                  <p style={{ fontFamily: "var(--font-thai)", fontSize: 14, color: "var(--text-muted)", marginBottom: 12 }}>ยังไม่มีฐานข้อมูลที่สร้างเอง</p>
                  <button className="btn-new-chat" style={{ margin: "0 auto", width: "auto", padding: "10px 24px" }} onClick={() => setTab("add")}>
                    <Plus size={16} /> เพิ่มฐานข้อมูลใหม่
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 2: ADD NEW DATABASE
        ══════════════════════════════════════════ */}
        {tab === "add" && (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 18, padding: "28px 28px 32px" }}>
            <h2 style={{ fontFamily: "var(--font-english)", fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
              <Plus size={18} style={{ color: "var(--page-accent)" }} /> สร้างฐานข้อมูล AI ใหม่
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* Icon picker */}
              <div>
                <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 8 }}>ไอคอน</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {EMOJI_OPTIONS.map((e) => (
                    <button key={e} onClick={() => setNewDB((p) => ({ ...p, icon: e }))}
                      style={{ width: 38, height: 38, borderRadius: 8, border: `2px solid ${newDB.icon === e ? "var(--accent-terracotta)" : "var(--border-light)"}`, background: newDB.icon === e ? "var(--bg-hover)" : "transparent", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name TH + EN */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>ชื่อฐานข้อมูล (ภาษาไทย) *</label>
                  <input type="text" className="text-input" placeholder="เช่น ฐานข้อมูล HR" value={newDB.nameTh || ""} onChange={(e) => setNewDB((p) => ({ ...p, nameTh: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>ชื่อ (English)</label>
                  <input type="text" className="text-input" placeholder="e.g. HR Database" value={newDB.name || ""} onChange={(e) => setNewDB((p) => ({ ...p, name: e.target.value }))} />
                </div>
              </div>

              {/* Description */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>คำอธิบาย (ภาษาไทย)</label>
                  <input type="text" className="text-input" placeholder="สั้นๆ 1 ประโยค" value={newDB.descriptionTh || ""} onChange={(e) => setNewDB((p) => ({ ...p, descriptionTh: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>Description (English)</label>
                  <input type="text" className="text-input" placeholder="One-line description" value={newDB.description || ""} onChange={(e) => setNewDB((p) => ({ ...p, description: e.target.value }))} />
                </div>
              </div>

              {/* System Prompt */}
              <div>
                <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>
                  System Prompt * <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>(บอก AI ว่าเป็นใคร รู้อะไร ตอบสไตล์ไหน)</span>
                </label>
                <textarea className="text-input" rows={6} style={{ resize: "vertical", fontFamily: "var(--font-thai)", fontSize: 13 }}
                  placeholder={`ตัวอย่าง:\nคุณคือ Thoth ผู้ช่วย AI ด้าน HR ของ INT\nคุณรู้เรื่อง:\n- สวัสดิการพนักงาน\n- กระบวนการสมัครงาน\n- นโยบาย HR\nตอบเป็นภาษาไทยเสมอ`}
                  value={newDB.systemPrompt || ""} onChange={(e) => setNewDB((p) => ({ ...p, systemPrompt: e.target.value }))} />
              </div>

              {/* Example questions */}
              <div>
                <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 8 }}>ตัวอย่างคำถาม (ไม่บังคับ)</label>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {(newDB.exampleQuestions || []).map((q, i) => (
                    <div key={i} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span style={{ fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-muted)", width: 20, textAlign: "right", flexShrink: 0 }}>{i + 1}.</span>
                      <input type="text" className="text-input" style={{ flex: 1, padding: "7px 12px", fontSize: 13 }}
                        placeholder={`ตัวอย่างคำถาม ${i + 1}`} value={q}
                        onChange={(e) => {
                          const updated = [...(newDB.exampleQuestions || [])];
                          updated[i] = e.target.value;
                          setNewDB((p) => ({ ...p, exampleQuestions: updated }));
                        }} />
                      <button onClick={() => setNewDB((p) => ({ ...p, exampleQuestions: (p.exampleQuestions || []).filter((_, idx) => idx !== i) }))}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => setNewDB((p) => ({ ...p, exampleQuestions: [...(p.exampleQuestions || []), ""] }))}
                    style={{ alignSelf: "flex-start", padding: "6px 14px", background: "none", border: "1.5px dashed var(--border-medium)", borderRadius: 8, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6 }}>
                    <Plus size={12} /> เพิ่มคำถาม
                  </button>
                </div>
              </div>

              {/* Errors / Success */}
              {newDBErr && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(160,72,48,0.1)", border: "1px solid var(--accent-rust)", borderRadius: 10 }}>
                  <AlertCircle size={14} style={{ color: "var(--accent-rust)" }} />
                  <span style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-rust)" }}>{newDBErr}</span>
                </div>
              )}
              {newDBSuccess && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(74,120,64,0.1)", border: "1px solid var(--accent-sage)", borderRadius: 10 }}>
                  <Check size={14} style={{ color: "var(--accent-sage)" }} />
                  <span style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-sage)" }}>{newDBSuccess}</span>
                </div>
              )}

              {/* Submit */}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn-secondary" onClick={() => setTab("databases")} style={{ flex: 1 }}>ยกเลิก</button>
                <button className="btn-save" onClick={handleAddDB} style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <Plus size={16} /> สร้างฐานข้อมูล
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 3: CHANGE PASSWORD
        ══════════════════════════════════════════ */}
        {tab === "password" && (
          <div style={{ maxWidth: 460 }}>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 18, padding: "28px 28px 32px" }}>
              <h2 style={{ fontFamily: "var(--font-english)", fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
                <Key size={18} style={{ color: "var(--page-accent)" }} /> เปลี่ยนรหัสผ่าน Admin
              </h2>
              <p style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--text-muted)", marginBottom: 24 }}>รหัสผ่านจะถูกบันทึกไว้ใน browser นี้เท่านั้น</p>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>รหัสผ่านปัจจุบัน</label>
                  <div style={{ position: "relative" }}>
                    <input type={showCurPw ? "text" : "password"} className="text-input" placeholder="รหัสผ่านปัจจุบัน" value={curPw} onChange={(e) => setCurPw(e.target.value)} style={{ paddingRight: 44 }} />
                    <button onClick={() => setShowCurPw((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                      {showCurPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>รหัสผ่านใหม่ (อย่างน้อย 6 ตัว)</label>
                  <div style={{ position: "relative" }}>
                    <input type={showNewPw ? "text" : "password"} className="text-input" placeholder="รหัสผ่านใหม่" value={newPw} onChange={(e) => setNewPw(e.target.value)} style={{ paddingRight: 44 }} />
                    <button onClick={() => setShowNewPw((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>ยืนยันรหัสผ่านใหม่</label>
                  <input type="password" className="text-input" placeholder="ยืนยันรหัสผ่านใหม่" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                  {confirmPw && newPw && (
                    <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}>
                      {newPw === confirmPw
                        ? <><Check size={13} style={{ color: "var(--accent-sage)" }} /><span style={{ fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--accent-sage)" }}>รหัสผ่านตรงกัน</span></>
                        : <><X size={13} style={{ color: "var(--accent-rust)" }} /><span style={{ fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--accent-rust)" }}>รหัสผ่านไม่ตรงกัน</span></>
                      }
                    </div>
                  )}
                </div>

                {pwChangeErr && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(160,72,48,0.1)", border: "1px solid var(--accent-rust)", borderRadius: 10 }}>
                    <AlertCircle size={14} style={{ color: "var(--accent-rust)" }} />
                    <span style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-rust)" }}>{pwChangeErr}</span>
                  </div>
                )}
                {pwChangeMsg && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(74,120,64,0.1)", border: "1px solid var(--accent-sage)", borderRadius: 10 }}>
                    <Check size={14} style={{ color: "var(--accent-sage)" }} />
                    <span style={{ fontFamily: "var(--font-thai)", fontSize: 13, color: "var(--accent-sage)" }}>{pwChangeMsg}</span>
                  </div>
                )}

                <button className="btn-save" onClick={handleChangePassword} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <RefreshCw size={15} /> เปลี่ยนรหัสผ่าน
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

/* ================================================================
   FIXED DB CARD
================================================================ */
function FixedDBCard({ db, onUpdate, onToggle, onPreview }: {
  db: AdminDB;
  onUpdate: (id: string, field: keyof AdminOverride, value: string | string[]) => void;
  onToggle: (id: string) => void;
  onPreview: () => void;
}) {
  const promptValue = db.override?.customSystemPrompt ?? "";
  const questions = db.override?.exampleQuestions ?? db.exampleQuestions;

  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 14, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", cursor: "pointer" }} onClick={() => onToggle(db.id)}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: db.bgGradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{db.icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-english)", fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{db.nameTh}</div>
          <div style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)" }}>
            {promptValue ? "✏️ Custom Prompt" : "📌 Default Prompt"} · /chat/{db.slug}
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onPreview(); }}
          style={{ padding: "5px 12px", background: db.accentColor + "20", border: `1px solid ${db.accentColor}40`, borderRadius: 7, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 12, color: db.accentColor, display: "flex", alignItems: "center", gap: 4 }}>
          <Eye size={11} /> ดูตัวอย่าง
        </button>
        <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}>
          {db.isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>
      </div>

      {db.isExpanded && (
        <div style={{ borderTop: "1px solid var(--border-light)", padding: "18px 18px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
          {/* System Prompt */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
                <Edit3 size={13} style={{ color: "var(--text-muted)" }} /> System Prompt
              </label>
              {promptValue && (
                <button onClick={() => onUpdate(db.id, "customSystemPrompt", "")}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent-rust)", fontFamily: "var(--font-thai)", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
                  <X size={12} /> รีเซ็ต
                </button>
              )}
            </div>
            <textarea className="text-input" rows={5} style={{ resize: "vertical", fontFamily: "var(--font-thai)", fontSize: 13 }}
              placeholder={db.systemPrompt}
              value={promptValue}
              onChange={(e) => onUpdate(db.id, "customSystemPrompt", e.target.value)} />
            <p style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>ว่างไว้ = ใช้ Default · มีข้อความ = Override Default</p>
          </div>

          {/* Example questions */}
          <div>
            <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              💬 ตัวอย่างคำถาม
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {questions.map((q, i) => (
                <div key={i} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-muted)", width: 20, textAlign: "right", flexShrink: 0 }}>{i + 1}.</span>
                  <input type="text" className="text-input" style={{ flex: 1, padding: "7px 11px", fontSize: 13 }} value={q}
                    onChange={(e) => {
                      const updated = [...questions];
                      updated[i] = e.target.value;
                      onUpdate(db.id, "exampleQuestions", updated);
                    }} />
                  <button onClick={() => onUpdate(db.id, "exampleQuestions", questions.filter((_, idx) => idx !== i))}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button onClick={() => onUpdate(db.id, "exampleQuestions", [...questions, ""])}
                style={{ alignSelf: "flex-start", padding: "5px 12px", background: "none", border: "1.5px dashed var(--border-medium)", borderRadius: 7, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 5 }}>
                <Plus size={11} /> เพิ่มคำถาม
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={{ fontFamily: "var(--font-thai)", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>📝 หมายเหตุ Staff</label>
            <textarea className="text-input" rows={2} style={{ resize: "vertical", fontFamily: "var(--font-thai)", fontSize: 13 }}
              placeholder="บันทึกข้อมูลสำหรับ staff เท่านั้น..."
              value={db.override?.notes || ""}
              onChange={(e) => onUpdate(db.id, "notes", e.target.value)} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   CUSTOM DB CARD
================================================================ */
function CustomDBCard({ db, onDelete, onPreview }: {
  db: DatabaseConfig;
  onDelete: (id: string) => void;
  onPreview: () => void;
}) {
  const [confirmDel, setConfirmDel] = useState(false);

  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 42, height: 42, borderRadius: 11, background: db.bgGradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{db.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "var(--font-english)", fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{db.nameTh}</div>
        <div style={{ fontFamily: "var(--font-thai)", fontSize: 11, color: "var(--text-muted)" }}>✨ Custom · /chat/{db.slug}</div>
      </div>
      <button onClick={onPreview}
        style={{ padding: "5px 12px", background: db.accentColor + "20", border: `1px solid ${db.accentColor}40`, borderRadius: 7, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 12, color: db.accentColor, display: "flex", alignItems: "center", gap: 4 }}>
        <Eye size={11} /> ดูตัวอย่าง
      </button>
      {!confirmDel ? (
        <button onClick={() => setConfirmDel(true)}
          style={{ padding: "5px 10px", background: "none", border: "1px solid var(--border-light)", borderRadius: 7, cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
          <Trash2 size={14} />
        </button>
      ) : (
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => onDelete(db.id)}
            style={{ padding: "5px 10px", background: "var(--accent-rust)", border: "none", borderRadius: 7, cursor: "pointer", color: "white", fontFamily: "var(--font-thai)", fontSize: 12 }}>
            ลบ
          </button>
          <button onClick={() => setConfirmDel(false)}
            style={{ padding: "5px 10px", background: "none", border: "1px solid var(--border-light)", borderRadius: 7, cursor: "pointer", fontFamily: "var(--font-thai)", fontSize: 12, color: "var(--text-secondary)" }}>
            ยกเลิก
          </button>
        </div>
      )}
    </div>
  );
}
