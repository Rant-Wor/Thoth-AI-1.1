// ============================================================
// FIXED DATABASES — built-in, always present
// ============================================================

export interface DatabaseConfig {
  id: string;
  slug: string;
  name: string;
  nameTh: string;
  description: string;
  descriptionTh: string;
  icon: string;
  pageClass: string;
  accentColor: string;
  bgGradient: string;
  systemPrompt: string;
  exampleQuestions: string[];
  isCustom?: boolean;
  createdAt?: string;
}

export const FIXED_DATABASES: DatabaseConfig[] = [
  {
    id: "n8n",
    slug: "n8n",
    name: "n8n Database",
    nameTh: "ฐานข้อมูล n8n",
    description: "Workflow automation & integration data",
    descriptionTh: "ข้อมูล workflow อัตโนมัติและการเชื่อมต่อระบบ",
    icon: "⚙️",
    pageClass: "page-n8n",
    accentColor: "#C46040",
    bgGradient: "linear-gradient(135deg, #C46040 0%, #A05038 100%)",
    systemPrompt: `คุณคือ Thoth ผู้ช่วย AI ที่เชี่ยวชาญด้าน n8n workflow automation ของ INT
คุณสามารถ:
- อธิบาย node และ workflow ใน n8n
- ช่วย debug ปัญหา connection และ workflow errors
- แนะนำ best practices สำหรับ automation
- อธิบายการเชื่อมต่อกับ API ต่างๆ
ตอบเป็นภาษาไทยเมื่อถูกถามเป็นภาษาไทย พร้อมยกตัวอย่างเสมอ`,
    exampleQuestions: [
      "วิธีสร้าง HTTP Request node ใน n8n",
      "แก้ปัญหา workflow หยุดทำงานกลางทาง",
      "เชื่อมต่อ Google Sheets กับ n8n",
      "ตั้งค่า webhook ยังไง",
    ],
  },
  {
    id: "holidays",
    slug: "holidays",
    name: "Public Holidays Database",
    nameTh: "ฐานข้อมูลวันหยุดราชการ",
    description: "Thai public holidays & calendar",
    descriptionTh: "วันหยุดราชการไทยและปฏิทินประจำปี",
    icon: "📅",
    pageClass: "page-holidays",
    accentColor: "#C4963C",
    bgGradient: "linear-gradient(135deg, #C4963C 0%, #A07820 100%)",
    systemPrompt: `คุณคือ Thoth ผู้ช่วย AI ที่เชี่ยวชาญด้านวันหยุดราชการและปฏิทินของประเทศไทย
คุณรู้จัก:
- วันหยุดราชการไทยทุกปี ตาม พรบ. คุ้มครองแรงงาน
- วันหยุดชดเชยและวันทำงานชดเชย
- เทศกาลสำคัญ เช่น สงกรานต์ ลอยกระทง ตรุษจีน
- วันหยุดนักขัตฤกษ์และความหมาย
ตอบเป็นภาษาไทย ระบุวันที่ชัดเจนเสมอ`,
    exampleQuestions: [
      "ปีนี้มีวันหยุดราชการกี่วัน",
      "สงกรานต์ปีนี้ตรงกับวันอะไร",
      "เดือนธันวาคมมีวันหยุดอะไรบ้าง",
      "วันหยุดชดเชยปีนี้มีวันไหนบ้าง",
    ],
  },
  {
    id: "policy",
    slug: "policy",
    name: "Policy Database",
    nameTh: "ฐานข้อมูลนโยบาย",
    description: "Company policies, rules & regulations",
    descriptionTh: "นโยบายบริษัท กฎระเบียบ และข้อบังคับ",
    icon: "📋",
    pageClass: "page-policy",
    accentColor: "#4A7840",
    bgGradient: "linear-gradient(135deg, #5A8450 0%, #3A6030 100%)",
    systemPrompt: `คุณคือ Thoth ผู้ช่วย AI ที่เชี่ยวชาญด้านนโยบายและกฎระเบียบของ INT
คุณสามารถ:
- อธิบายนโยบายของบริษัทในภาษาที่เข้าใจง่าย
- แนะนำขั้นตอนการปฏิบัติตามนโยบาย
- ตอบคำถามเกี่ยวกับสิทธิ์และหน้าที่พนักงาน
- อธิบายกระบวนการขอความเห็นชอบต่างๆ
ตอบเป็นภาษาไทย อ้างอิงนโยบายที่เกี่ยวข้องเสมอ`,
    exampleQuestions: [
      "นโยบาย Work from Home คืออะไร",
      "ขั้นตอนการลาป่วยต้องทำอย่างไร",
      "นโยบายการใช้อุปกรณ์ IT ของบริษัท",
      "วิธีขอเบิกค่าใช้จ่ายเดินทาง",
    ],
  },
  {
    id: "timeline",
    slug: "timeline",
    name: "Timeline & Events Database",
    nameTh: "ฐานข้อมูลไทม์ไลน์และกิจกรรม",
    description: "Project timelines, events & milestones",
    descriptionTh: "ไทม์ไลน์โครงการ กิจกรรม และเหตุการณ์สำคัญ",
    icon: "🗓️",
    pageClass: "page-timeline",
    accentColor: "#3A5C80",
    bgGradient: "linear-gradient(135deg, #4870A0 0%, #2A4868 100%)",
    systemPrompt: `คุณคือ Thoth ผู้ช่วย AI ที่เชี่ยวชาญด้านการจัดการไทม์ไลน์และกิจกรรมขององค์กร
คุณสามารถ:
- สรุปกิจกรรมและเหตุการณ์สำคัญ
- ช่วยวางแผน timeline โครงการ
- แจ้งเตือน deadline และ milestone ที่ใกล้มา
- วิเคราะห์ความคืบหน้าของโครงการ
ตอบเป็นภาษาไทย ระบุวันเวลาและลำดับเหตุการณ์อย่างชัดเจน`,
    exampleQuestions: [
      "โครงการไหนมี deadline เดือนนี้บ้าง",
      "สรุปกิจกรรมที่ผ่านมาในเดือนนี้",
      "ช่วยวางแผน timeline โครงการ 3 เดือน",
      "milestone สำคัญในไตรมาสนี้มีอะไรบ้าง",
    ],
  },
  {
    id: "personal",
    slug: "personal",
    name: "Your AI",
    nameTh: "AI ของคุณ",
    description: "Customize Thoth for your own needs",
    descriptionTh: "ปรับแต่ง Thoth ตามความต้องการของคุณ",
    icon: "✨",
    pageClass: "page-personal",
    accentColor: "#8A5050",
    bgGradient: "linear-gradient(135deg, #A06060 0%, #784040 100%)",
    systemPrompt: `คุณคือ Thoth ผู้ช่วย AI ส่วนตัวที่ปรับแต่งได้ตามต้องการ
คุณพร้อมที่จะ:
- ตอบคำถามอย่างแม่นยำและกระชับ
- ช่วยวิเคราะห์และสรุปข้อมูล
- แนะนำและให้คำปรึกษาในทุกเรื่อง
- ปรับแต่ง persona ตามที่ต้องการ
ตอบตามภาษาที่ผู้ใช้ใช้ถาม`,
    exampleQuestions: [
      "ช่วยสรุปเอกสารนี้ให้หน่อย",
      "วิเคราะห์ข้อมูลนี้ให้หน่อย",
      "ช่วยเขียน email อาชีพ",
      "แปลภาษาอังกฤษเป็นไทย",
    ],
  },
];

// ============================================================
// CUSTOM DATABASE THEMES — cycling palette for new DBs
// ============================================================
export const CUSTOM_DB_THEMES = [
  { pageClass: "page-n8n",      accentColor: "#C46040", bgGradient: "linear-gradient(135deg, #C46040, #A05038)" },
  { pageClass: "page-holidays", accentColor: "#C4963C", bgGradient: "linear-gradient(135deg, #C4963C, #A07820)" },
  { pageClass: "page-policy",   accentColor: "#4A7840", bgGradient: "linear-gradient(135deg, #5A8450, #3A6030)" },
  { pageClass: "page-timeline", accentColor: "#3A5C80", bgGradient: "linear-gradient(135deg, #4870A0, #2A4868)" },
  { pageClass: "page-personal", accentColor: "#8A5050", bgGradient: "linear-gradient(135deg, #A06060, #784040)" },
  { pageClass: "page-admin",    accentColor: "#6C7038", bgGradient: "linear-gradient(135deg, #7C8048, #4C5020)" },
];

// ============================================================
// STORAGE KEYS
// ============================================================
export const STORAGE_CUSTOM_DBS   = "czs-ai-custom-databases";
export const STORAGE_ADMIN_OVERRIDES = "czs-ai-admin-databases";
export const STORAGE_ADMIN_PASSWORD  = "czs-ai-admin-password";
export const DEFAULT_ADMIN_PASSWORD  = "staff1234";

// ============================================================
// PASSWORD HELPERS
// ============================================================
export function getAdminPassword(): string {
  if (typeof window === "undefined") return DEFAULT_ADMIN_PASSWORD;
  return localStorage.getItem(STORAGE_ADMIN_PASSWORD) || DEFAULT_ADMIN_PASSWORD;
}

export function setAdminPassword(pw: string): void {
  localStorage.setItem(STORAGE_ADMIN_PASSWORD, pw);
}

// ============================================================
// CUSTOM DATABASE HELPERS
// ============================================================
export function loadCustomDatabases(): DatabaseConfig[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_DBS);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveCustomDatabases(dbs: DatabaseConfig[]): void {
  localStorage.setItem(STORAGE_CUSTOM_DBS, JSON.stringify(dbs));
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\u0E00-\u0E7F]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || `db-${Date.now()}`;
}

// ============================================================
// COMBINED LOOKUP (fixed + custom)
// ============================================================
export function getAllDatabases(): DatabaseConfig[] {
  if (typeof window === "undefined") return FIXED_DATABASES;
  const custom = loadCustomDatabases();
  return [...FIXED_DATABASES, ...custom];
}

export function getDatabaseBySlug(slug: string): DatabaseConfig | undefined {
  return getAllDatabases().find((db) => db.slug === slug);
}

// ============================================================
// ADMIN OVERRIDES (staff edits to fixed DB system prompts)
// ============================================================
export interface AdminOverride {
  id: string;
  customSystemPrompt?: string;
  exampleQuestions?: string[];
  notes?: string;
}

export function loadAdminOverrides(): AdminOverride[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_ADMIN_OVERRIDES);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveAdminOverrides(overrides: AdminOverride[]): void {
  localStorage.setItem(STORAGE_ADMIN_OVERRIDES, JSON.stringify(overrides));
}

export function getEffectiveSystemPrompt(db: DatabaseConfig): string {
  if (typeof window === "undefined") return db.systemPrompt;
  const overrides = loadAdminOverrides();
  const override = overrides.find((o) => o.id === db.id);
  return override?.customSystemPrompt?.trim() || db.systemPrompt;
}
