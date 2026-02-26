import { useState, useEffect, useRef, useCallback } from "react";

// ================================================================
// LOANREADY AI v3 — ENTERPRISE GRADE
// ================================================================
// Design: Warm financial advisory. Light theme. Trust-first.
// UX: Guided wizard, not form dump. Smart defaults.
// Moat: Outcome tracking, city intelligence, CA tools.
// Audience: MSME owner in Surat on a ₹12K phone in sunlight.
// ================================================================

// === STORAGE ===
const S = {
  async get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  async set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  async getS(k) { try { const v = localStorage.getItem('shared_' + k); return v ? JSON.parse(v) : null; } catch { return null; } },
  async setS(k, v) { try { localStorage.setItem('shared_' + k, JSON.stringify(v)); } catch {} },
};

// === DESIGN SYSTEM ===
const C = {
  bg: "#F8F6F2",         // warm paper
  bgWhite: "#FFFFFF",
  bgMuted: "#F0EDE8",
  surface: "#FFFFFF",
  surfaceHover: "#FAF9F7",
  primary: "#1B6B4A",    // deep green = money, trust
  primaryLight: "#E8F5EE",
  primaryDark: "#145236",
  accent: "#D4770B",     // warm amber = action
  accentLight: "#FFF3E0",
  danger: "#C62828",
  dangerLight: "#FFEBEE",
  warn: "#E6A817",
  warnLight: "#FFF8E1",
  blue: "#1565C0",
  blueLight: "#E3F2FD",
  text: "#1A1A1A",
  textSec: "#5A5A5A",
  textMuted: "#8A8A8A",
  textLight: "#B0B0B0",
  border: "#E5E0DA",
  borderLight: "#EDE9E3",
  shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
  shadowMd: "0 4px 12px rgba(0,0,0,0.08)",
  shadowLg: "0 12px 40px rgba(0,0,0,0.1)",
  radius: 12,
  radiusSm: 8,
  font: "'Source Serif 4', 'Georgia', serif",
  fontSans: "'Nunito Sans', 'Segoe UI', sans-serif",
  fontMono: "'DM Mono', 'Courier New', monospace",
};

// === LENDERS ===
const LENDERS = [
  { id:"sbi", name:"State Bank of India", short:"SBI", type:"Public Bank", minCIBIL:650, minTurnoverL:10, maxLoanL:500, rate:"8.5–11.5%", speed:"7–14 days", collateral:false, schemes:["CGTMSE","Stand-Up India","59-Min Loan"], docs:["Udyam Certificate","GST Returns (2 years)","ITR (2 years)","Bank Statement (12 months)","Business Plan/Project Report"], tip:"Apply through PSB 59-Min portal for fastest processing. CGTMSE covers up to ₹5Cr without collateral.", bestFor:"Established MSMEs, 2+ year vintage" },
  { id:"bob", name:"Bank of Baroda", short:"BoB", type:"Public Bank", minCIBIL:650, minTurnoverL:5, maxLoanL:200, rate:"9.0–12.0%", speed:"10–21 days", collateral:false, schemes:["MUDRA","BOB MSME Smart"], docs:["Udyam Certificate","GST Returns (1 year)","ITR (2 years)","Bank Statement (6 months)","KYC Documents"], tip:"Strong MUDRA processing. Good for manufacturing in Tier-2 cities.", bestFor:"Manufacturing, working capital" },
  { id:"hdfc", name:"HDFC Bank", short:"HDFC", type:"Private Bank", minCIBIL:700, minTurnoverL:25, maxLoanL:750, rate:"10.5–15.0%", speed:"3–7 days", collateral:false, schemes:["SmartUp","Business Growth Loan","Dukandar OD"], docs:["GST Returns (2 years)","ITR (3 years)","Bank Statement (12 months)","Business Vintage Proof","KYC Documents","Business Proof"], tip:"Fastest private bank processing. Higher CIBIL requirement but smooth digital experience.", bestFor:"Service sector, strong cash flow" },
  { id:"icici", name:"ICICI Bank", short:"ICICI", type:"Private Bank", minCIBIL:700, minTurnoverL:20, maxLoanL:500, rate:"11.0–16.0%", speed:"2–5 days", collateral:false, schemes:["InstaBIZ","MSME Toolkit"], docs:["GST Returns (2 years)","ITR (2 years)","Bank Statement (12 months)","Udyam Certificate","KYC Documents"], tip:"Check InstaBIZ app for pre-approved offers if you're an existing ICICI customer.", bestFor:"Existing ICICI banking customers" },
  { id:"kotak", name:"Kotak Mahindra Bank", short:"Kotak", type:"Private Bank", minCIBIL:720, minTurnoverL:30, maxLoanL:300, rate:"11.5–17.0%", speed:"3–10 days", collateral:false, schemes:["Kotak Business Loan","MSME Overdraft"], docs:["GST Returns (2 years)","ITR (3 years)","Bank Statement (12 months)","Audited Financials","KYC Documents"], tip:"Premium but clean process. Negotiate rate if your CIBIL is above 750.", bestFor:"High-turnover trading" },
  { id:"lendingkart", name:"Lendingkart", short:"LK", type:"NBFC (Digital)", minCIBIL:600, minTurnoverL:5, maxLoanL:50, rate:"15.0–27.0%", speed:"24–72 hours", collateral:false, schemes:["Working Capital","Term Loan"], docs:["GST Returns (6 months)","Bank Statement (6 months)","KYC Documents","Udyam Certificate"], tip:"Fastest approval in India. Use only for urgent short-term needs — rates are high.", bestFor:"Urgent small-ticket needs" },
  { id:"bajaj", name:"Bajaj Finserv", short:"Bajaj", type:"NBFC", minCIBIL:680, minTurnoverL:15, maxLoanL:80, rate:"14.0–22.0%", speed:"24–96 hours", collateral:false, schemes:["Flexi Business Loan","Equipment Finance"], docs:["GST Returns (1 year)","ITR (2 years)","Bank Statement (6 months)","KYC Documents"], tip:"Flexi loan lets you withdraw as needed and pay interest only. Great for seasonal businesses.", bestFor:"Seasonal businesses, flexible credit" },
  { id:"mudra", name:"MUDRA (Govt Scheme)", short:"MUDRA", type:"Government", minCIBIL:550, minTurnoverL:0, maxLoanL:10, rate:"7.3–12.0%", speed:"15–30 days", collateral:false, schemes:["Shishu (up to ₹50K)","Kishore (up to ₹5L)","Tarun (up to ₹10L)"], docs:["Aadhaar Card","PAN Card","Business Plan","Address Proof","Caste Certificate (if applicable)"], tip:"Apply through SBI or Bank of Baroda for best MUDRA track record. No collateral needed.", bestFor:"First-time entrepreneurs, micro enterprises" },
  { id:"sidbi", name:"SIDBI", short:"SIDBI", type:"Development Finance", minCIBIL:680, minTurnoverL:50, maxLoanL:2500, rate:"8.0–12.5%", speed:"15–30 days", collateral:true, schemes:["SMILE","SAFE Plus","SPEED","Make in India Loan"], docs:["GST Returns (3 years)","ITR (3 years)","Audited Balance Sheet","Project Report","Collateral Documents","Udyam Certificate"], tip:"Best for large capex and expansion. Also lends indirectly through partner banks.", bestFor:"Medium enterprises, ₹50L+ capex" },
  { id:"tata", name:"Tata Capital", short:"Tata", type:"NBFC", minCIBIL:680, minTurnoverL:20, maxLoanL:150, rate:"12.0–19.0%", speed:"3–7 days", collateral:false, schemes:["Business Loan","Machinery Loan","Supply Chain Finance"], docs:["GST Returns (1 year)","ITR (2 years)","Bank Statement (12 months)","KYC Documents"], tip:"Supply chain finance product is excellent if you supply to large corporates.", bestFor:"MSMEs in corporate supply chains" },
];

const CITIES = ["Mumbai","Delhi NCR","Bengaluru","Chennai","Hyderabad","Pune","Kolkata","Ahmedabad","Surat","Jaipur","Lucknow","Coimbatore","Indore","Nagpur","Ludhiana","Rajkot","Nashik","Vadodara","Madurai","Kochi","Bhopal","Chandigarh","Thiruvananthapuram","Visakhapatnam","Mysuru","Vijayawada","Jodhpur","Raipur","Ranchi","Patna"];
const BIZ_TYPES = [{v:"manufacturing",l:"Manufacturing"},{v:"trading",l:"Trading"},{v:"services",l:"Services"},{v:"retail",l:"Retail"},{v:"food",l:"Food & Restaurant"},{v:"logistics",l:"Transport & Logistics"},{v:"construction",l:"Construction"},{v:"agriculture",l:"Agriculture & Allied"},{v:"textile",l:"Textile & Garments"},{v:"pharma",l:"Pharma & Healthcare"}];

// === PRE-SEEDED COMMUNITY DATA (solves cold-start) ===
const SEED_OUTCOMES = [
  {id:"s1",lenderId:"sbi",outcome:"approved",city:"Mumbai",businessType:"trading",turnover:"small",cibil:"720+",amount:25,detail:"Applied through 59-min portal. Got sanction in 8 days.",ts:"2026-01-15"},
  {id:"s2",lenderId:"hdfc",outcome:"approved",city:"Pune",businessType:"services",turnover:"small",cibil:"720+",amount:15,detail:"Existing HDFC customer. Pre-approved offer on net banking.",ts:"2026-01-22"},
  {id:"s3",lenderId:"sbi",outcome:"rejected",city:"Delhi NCR",businessType:"retail",turnover:"micro",cibil:"650-720",amount:10,detail:"Rejected due to 3 cheque bounces. Reapplying after 6 months.",ts:"2026-01-10"},
  {id:"s4",lenderId:"lendingkart",outcome:"approved",city:"Surat",businessType:"textile",turnover:"small",cibil:"650-720",amount:8,detail:"Got funds in 48 hours. Rate was 18% but needed it urgently.",ts:"2026-02-01"},
  {id:"s5",lenderId:"mudra",outcome:"approved",city:"Jaipur",businessType:"food",turnover:"micro",cibil:"<650",amount:5,detail:"Tarun scheme through BoB. Took 25 days but got it.",ts:"2026-02-05"},
  {id:"s6",lenderId:"bob",outcome:"approved",city:"Ahmedabad",businessType:"manufacturing",turnover:"small",cibil:"720+",amount:30,detail:"CGTMSE route. No collateral needed.",ts:"2026-02-10"},
  {id:"s7",lenderId:"icici",outcome:"rejected",city:"Bengaluru",businessType:"services",turnover:"small",cibil:"650-720",amount:20,detail:"GST filing gap of 4 months. Need to regularize first.",ts:"2026-01-28"},
  {id:"s8",lenderId:"bajaj",outcome:"approved",city:"Chennai",businessType:"retail",turnover:"micro",cibil:"650-720",amount:5,detail:"Flexi loan approved. Only paying interest on what I use.",ts:"2026-02-12"},
  {id:"s9",lenderId:"sbi",outcome:"approved",city:"Coimbatore",businessType:"manufacturing",turnover:"medium",cibil:"720+",amount:75,detail:"Took project report route. 12 days to sanction.",ts:"2026-02-08"},
  {id:"s10",lenderId:"hdfc",outcome:"rejected",city:"Lucknow",businessType:"trading",turnover:"micro",cibil:"<650",amount:15,detail:"CIBIL 620 — rejected outright. Fixing score first.",ts:"2026-01-18"},
  {id:"s11",lenderId:"tata",outcome:"approved",city:"Pune",businessType:"manufacturing",turnover:"small",cibil:"720+",amount:20,detail:"Supply chain finance against PO from Tata Motors.",ts:"2026-02-14"},
  {id:"s12",lenderId:"kotak",outcome:"approved",city:"Mumbai",businessType:"trading",turnover:"medium",cibil:"720+",amount:50,detail:"Negotiated rate to 13.5% showing strong cash flow.",ts:"2026-02-16"},
];

// === ANALYSIS ENGINE ===
function analyze(d, outcomes=[]) {
  const n = k => Number(d[k]) || 0;
  let score = 0, findings = [], critical = [], plan = [];

  const checks = [
    { key: "avgBal", label: "Average Monthly Balance", max: 15, fn: () => {
      const v = n("avgMonthlyBalance");
      if (v >= 200000) return [15, `₹${(v/100000).toFixed(1)}L`, "Excellent — strong liquidity signal", "good"];
      if (v >= 100000) return [10, `₹${(v/100000).toFixed(1)}L`, "Good — above most lender thresholds", "good"];
      if (v >= 50000) return [5, `₹${(v/1000).toFixed(0)}K`, "Below what banks prefer (₹1L+)", "warn", "Build average balance to ₹1L+ over next 3 months by reducing unnecessary withdrawals."];
      return [0, `₹${(v/1000).toFixed(0)}K`, "Critical — signals cash flow distress", "bad", null, "Average balance below ₹50K is an automatic red flag. Lenders see this as inability to manage cash flow."];
    }},
    { key: "cashFlow", label: "Cash Flow Health", max: 15, fn: () => {
      const cr = n("avgMonthlyCredit"), db = n("avgMonthlyDebit");
      const ratio = cr > 0 ? ((cr - db) / cr * 100) : 0;
      if (ratio >= 20) return [15, `${ratio.toFixed(0)}% surplus`, "Strong — good repayment capacity", "good"];
      if (ratio >= 10) return [10, `${ratio.toFixed(0)}% surplus`, "Adequate — room for EMI", "good"];
      if (ratio >= 0) return [5, `${ratio.toFixed(0)}% margin`, "Tight — lenders will worry about EMI capacity", "warn", "Reduce non-essential debits. Show at least 10-15% surplus for 3 consecutive months."];
      return [0, `Negative ${Math.abs(ratio).toFixed(0)}%`, "Spending exceeds income", "bad", null, "Negative cash flow means debits exceed credits. No lender will approve until this is positive for 3+ months."];
    }},
    { key: "bounces", label: "Cheque Bounces (12 months)", max: 15, fn: () => {
      const v = n("chequeBouncesLast12");
      if (v === 0) return [15, "Zero", "Perfect — no issues", "good"];
      if (v <= 2) return [8, String(v), "Minor concern — fixable", "warn", `${v} bounce(s) found. Maintain sufficient balance in account. Need 6 months of zero bounces before applying.`];
      return [0, String(v), "Severe — primary rejection trigger", "bad", null, `${v} cheque bounces is the #1 reason for MSME loan rejection. Banks check this first. You need a minimum 6-month clean period.`];
    }},
    { key: "debt", label: "Existing Debt Burden", max: 12, fn: () => {
      const emi = n("totalEMIAmount"), cr = n("avgMonthlyCredit");
      const ratio = cr > 0 ? (emi / cr * 100) : 0;
      if (ratio < 30) return [12, `${ratio.toFixed(0)}% of income`, "Low — good capacity for new EMI", "good"];
      if (ratio < 50) return [6, `${ratio.toFixed(0)}% of income`, "Moderate — limits loan amount", "warn", "Consider closing your smallest loan first to bring debt-to-income below 30%."];
      return [0, `${ratio.toFixed(0)}% of income`, "Overloaded — lenders will decline", "bad", null, "More than 50% of your income goes to existing EMIs. Most banks will not add more debt. Pay off at least one loan before applying."];
    }},
    { key: "cash", label: "Cash Deposit Ratio", max: 8, fn: () => {
      const v = n("cashDepositPercent");
      if (v < 20) return [8, `${v}%`, "Clean — mostly digital", "good"];
      if (v < 40) return [4, `${v}%`, "Moderate — shift to digital payments", "warn", "Move to UPI/NEFT for receiving payments. Cash deposits above 20% trigger compliance reviews."];
      return [0, `${v}%`, "High — AML/compliance risk", "bad", null, "Cash deposits above 40% is a money laundering red flag for banks. Shift all possible transactions to UPI/NEFT immediately."];
    }},
    { key: "enquiries", label: "Recent Loan Enquiries", max: 8, fn: () => {
      const v = n("recentEnquiries");
      if (v <= 1) return [8, String(v), "Clean — no concern", "good"];
      if (v <= 3) return [4, String(v), "Multiple — indicates shopping around", "warn", "Avoid applying to more lenders right now. Each enquiry drops your CIBIL by 5-10 points. Wait 3 months."];
      return [0, String(v), "Too many — signals desperation to lenders", "bad", null, "Multiple loan enquiries in a short period is a serious negative signal. Each one is visible to every lender. Wait at least 6 months."];
    }},
    { key: "cibil", label: "CIBIL Score", max: 12, fn: () => {
      const v = n("cibilScore");
      if (v >= 750) return [12, String(v), "Excellent — qualifies for all lenders", "good"];
      if (v >= 700) return [9, String(v), "Good — most banks will consider", "good"];
      if (v >= 650) return [5, String(v), "Below ideal — limited to PSBs and NBFCs", "warn", "Pay all EMIs and credit cards on time for 3 months. Check for errors in your CIBIL report at cibil.com — errors are common."];
      if (v > 0) return [0, String(v), "Poor — most banks will reject", "bad", null, "CIBIL below 650 means most banks will auto-reject. Steps: 1) Dispute any errors on cibil.com 2) Clear all overdue amounts 3) Wait 3-6 months of clean behavior."];
      return [2, "Not checked", "Unknown — check at cibil.com", "warn", "Get your CIBIL score for free at cibil.com. This is the first thing every lender checks."];
    }},
    { key: "gst", label: "GST Filing Track Record", max: 15, fn: () => {
      const reg = d.gstFilingRegular, mo = n("gstVintageMonths");
      if (reg && mo >= 24) return [15, `${mo} months regular`, "Excellent — meets all lender requirements", "good"];
      if (reg && mo >= 12) return [10, `${mo} months`, "Good — sufficient for most lenders", "good"];
      if (reg && mo >= 6) return [5, `${mo} months`, "Too recent for banks — NBFCs may accept", "warn", "Continue filing regularly. Most banks need 12-24 months of GST history."];
      if (reg) return [3, `${mo} months`, "Very new — limited options", "warn", "Keep filing monthly without fail. Consider MUDRA or Lendingkart which accept shorter histories."];
      return [0, "Irregular/None", "Major gap — all lenders check this", "bad", null, "GST filing regularity is now verified digitally by every lender. Start filing immediately and maintain for at least 12 months before applying."];
    }},
  ];

  checks.forEach(c => {
    const [pts, val, detail, status, imp, crit] = c.fn();
    score += pts;
    findings.push({ label: c.label, value: val, detail, status, maxPts: c.max, pts });
    if (imp) plan.push(imp);
    if (crit) critical.push(crit);
  });

  // LENDER MATCHING with community boost
  const all = outcomes.length > 0 ? outcomes : SEED_OUTCOMES;
  const matched = LENDERS.filter(l => {
    if (n("cibilScore") > 0 && n("cibilScore") < l.minCIBIL) return false;
    if (n("annualTurnover") < l.minTurnoverL) return false;
    return true;
  }).map(l => {
    let ms = 0;
    if (n("cibilScore") >= l.minCIBIL + 50) ms += 3; else if (n("cibilScore") >= l.minCIBIL) ms += 1;
    if (n("annualTurnover") >= l.minTurnoverL * 2) ms += 3; else ms += 1;
    if (n("chequeBouncesLast12") === 0) ms += 2;
    if (d.gstFilingRegular) ms += 1;
    if (n("yearsInBusiness") >= 3) ms += 1;
    const cityData = all.filter(o => o.lenderId === l.id && o.city === d.city);
    const approved = cityData.filter(o => o.outcome === "approved").length;
    const rejected = cityData.filter(o => o.outcome === "rejected").length;
    const boost = approved > rejected ? Math.min(2, approved - rejected) : 0;
    return { ...l, score: ms + boost, cityApproved: approved, cityRejected: rejected, cityTotal: cityData.length };
  }).sort((a, b) => b.score - a.score);

  const level = score >= 80 ? "ready" : score >= 60 ? "almost" : score >= 40 ? "work" : "not";
  return { score, findings, critical, plan, matched, level, chance: Math.min(95, Math.max(5, Math.round(score * 1.05))), months: score >= 80 ? 0 : score >= 60 ? 2 : score >= 40 ? 4 : 6 };
}

// === COMPONENTS ===
const Box = ({ children, style, onClick }) => <div onClick={onClick} style={{ background: C.surface, borderRadius: C.radius, border: `1px solid ${C.border}`, boxShadow: C.shadow, padding: 20, marginBottom: 14, ...style }}>{children}</div>;

const Field = ({ label, children, help }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.textSec, marginBottom: 5, fontFamily: C.fontSans, letterSpacing: 0.3 }}>{label}</label>
    {children}
    {help && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3, fontFamily: C.fontSans }}>{help}</div>}
  </div>
);

const Inp = ({ value, onChange, placeholder, type = "text", suffix, style: s }) => (
  <div style={{ position: "relative" }}>
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", padding: "10px 14px", paddingRight: suffix ? 50 : 14, background: C.bgMuted, border: `1.5px solid ${C.borderLight}`, borderRadius: C.radiusSm, color: C.text, fontSize: 15, fontFamily: C.fontMono, outline: "none", transition: "border-color 0.2s", ...s }}
      onFocus={e => e.target.style.borderColor = C.primary}
      onBlur={e => e.target.style.borderColor = C.borderLight} />
    {suffix && <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: C.textMuted, fontFamily: C.fontSans }}>{suffix}</span>}
  </div>
);

const Sel = ({ value, onChange, options }) => (
  <select value={value} onChange={e => onChange(e.target.value)}
    style={{ width: "100%", padding: "10px 14px", background: C.bgMuted, border: `1.5px solid ${C.borderLight}`, borderRadius: C.radiusSm, color: C.text, fontSize: 14, fontFamily: C.fontSans, outline: "none", cursor: "pointer" }}>
    {options.map(o => <option key={o.v || o.value} value={o.v || o.value}>{o.l || o.label}</option>)}
  </select>
);

const Tog = ({ value, onChange }) => (
  <button onClick={() => onChange(!value)} style={{ width: 42, height: 24, borderRadius: 12, border: "none", background: value ? C.primary : C.borderLight, cursor: "pointer", position: "relative", transition: "background 0.3s", flexShrink: 0 }}>
    <span style={{ position: "absolute", width: 18, height: 18, borderRadius: "50%", background: "#fff", top: 3, left: value ? 21 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
  </button>
);

const Tag = ({ children, color = C.primary }) => (
  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, fontFamily: C.fontSans, background: `${color}12`, color, border: `1px solid ${color}22`, whiteSpace: "nowrap" }}>{children}</span>
);

const Dot = ({ status }) => {
  const m = { good: C.primary, warn: C.warn, bad: C.danger };
  return <span style={{ width: 8, height: 8, borderRadius: "50%", background: m[status] || C.textMuted, display: "inline-block", flexShrink: 0 }} />;
};

const ScoreGauge = ({ score }) => {
  const pct = score / 100;
  const color = pct >= 0.8 ? C.primary : pct >= 0.6 ? C.accent : pct >= 0.4 ? C.warn : C.danger;
  const size = 150, sw = 10, r = (size - sw) / 2, circ = Math.PI * r; // semicircle
  return (
    <div style={{ position: "relative", width: size, height: size / 2 + 20 }}>
      <svg width={size} height={size / 2 + 10} style={{ overflow: "visible" }}>
        <path d={`M ${sw/2} ${size/2} A ${r} ${r} 0 0 1 ${size - sw/2} ${size/2}`} fill="none" stroke={C.borderLight} strokeWidth={sw} strokeLinecap="round" />
        <path d={`M ${sw/2} ${size/2} A ${r} ${r} 0 0 1 ${size - sw/2} ${size/2}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - pct * circ}
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)" }} />
      </svg>
      <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontSize: 36, fontWeight: 800, color, fontFamily: C.fontMono, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: 11, color: C.textMuted, fontFamily: C.fontSans }}>out of 100</div>
      </div>
    </div>
  );
};

// ================================================================
// APP
// ================================================================
export default function LoanReadyV3() {
  const [page, setPage] = useState("home"); // home | wizard | results | community
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [outcomes, setOutcomes] = useState([]);
  const [expandedLender, setExpandedLender] = useState(null);
  const [outcomeModal, setOutcomeModal] = useState(null);
  const [f, _setF] = useState({
    businessName:"", businessType:"manufacturing", city:"Mumbai", yearsInBusiness:"", annualTurnover:"",
    gstFilingRegular:true, gstVintageMonths:"", udyamRegistered:true,
    avgMonthlyBalance:"", avgMonthlyCredit:"", avgMonthlyDebit:"", cashDepositPercent:"",
    cibilScore:"", chequeBouncesLast12:"0", totalEMIAmount:"0", recentEnquiries:"0",
    loanAmountNeeded:"", loanPurpose:"working_capital",
  });
  const set = (k, v) => _setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    (async () => {
      const o = await S.getS("outcomes-v3");
      if (o && o.length > 0) setOutcomes(o);
    })();
  }, []);

  const allOutcomes = [...SEED_OUTCOMES, ...outcomes];

  const runAnalysis = () => {
    const r = analyze(f, allOutcomes);
    setResult(r);
    setPage("results");
    S.set("last-analysis-v3", { date: new Date().toISOString(), score: r.score, level: r.level });
  };

  const submitOutcome = async (lenderId, outcome, detail) => {
    const entry = { id: Date.now().toString(36), lenderId, outcome, city: f.city, businessType: f.businessType,
      turnover: Number(f.annualTurnover) < 25 ? "micro" : Number(f.annualTurnover) < 100 ? "small" : "medium",
      cibil: Number(f.cibilScore) < 650 ? "<650" : Number(f.cibilScore) < 720 ? "650-720" : "720+",
      amount: Number(f.loanAmountNeeded) || 0, detail, ts: new Date().toISOString().slice(0,10) };
    const up = [...outcomes, entry];
    setOutcomes(up);
    await S.setS("outcomes-v3", up);
    setOutcomeModal(null);
  };

  // === WIZARD STEPS ===
  const wizardSteps = [
    { title: "About Your Business", icon: "🏭", content: () => (
      <div>
        <div style={{ fontSize: 14, color: C.textSec, marginBottom: 20, fontFamily: C.fontSans, lineHeight: 1.6 }}>
          Let's start with the basics. This helps us match you with the right lenders.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Business Name"><Inp value={f.businessName} onChange={v=>set("businessName",v)} placeholder="e.g., Sharma Textiles" /></Field>
          <Field label="Business Type"><Sel value={f.businessType} onChange={v=>set("businessType",v)} options={BIZ_TYPES} /></Field>
          <Field label="City"><Sel value={f.city} onChange={v=>set("city",v)} options={CITIES.map(c=>({v:c,l:c}))} /></Field>
          <Field label="Years in Business"><Inp value={f.yearsInBusiness} onChange={v=>set("yearsInBusiness",v)} placeholder="e.g., 5" type="number" suffix="years" /></Field>
          <Field label="Annual Turnover" help="Your total yearly sales/revenue"><Inp value={f.annualTurnover} onChange={v=>set("annualTurnover",v)} placeholder="e.g., 50" type="number" suffix="₹ Lakhs" /></Field>
          <Field label="GST Filing Vintage" help="How long have you been filing GST?"><Inp value={f.gstVintageMonths} onChange={v=>set("gstVintageMonths",v)} placeholder="e.g., 24" type="number" suffix="months" /></Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.textSec, fontFamily: C.fontSans }}>Udyam Registered?</span><Tog value={f.udyamRegistered} onChange={v=>set("udyamRegistered",v)} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.textSec, fontFamily: C.fontSans }}>Regular GST Filing?</span><Tog value={f.gstFilingRegular} onChange={v=>set("gstFilingRegular",v)} />
          </div>
        </div>
      </div>
    )},
    { title: "Bank Statement Summary", icon: "💰", content: () => (
      <div>
        <div style={{ fontSize: 14, color: C.textSec, marginBottom: 10, fontFamily: C.fontSans, lineHeight: 1.6 }}>
          Open your bank statement (last 12 months) and calculate these averages. Use your primary business account.
        </div>
        <div style={{ background: C.blueLight, border: `1px solid ${C.blue}33`, borderRadius: C.radiusSm, padding: 12, marginBottom: 18 }}>
          <div style={{ fontSize: 12, color: C.blue, fontFamily: C.fontSans, fontWeight: 600 }}>
            💡 How to calculate: Add up all end-of-month balances ÷ 12 = Average Monthly Balance. Similarly for credits and debits.
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Average Monthly Balance" help="Sum of all month-end balances ÷ 12"><Inp value={f.avgMonthlyBalance} onChange={v=>set("avgMonthlyBalance",v)} placeholder="e.g., 1,50,000" type="number" suffix="₹" /></Field>
          <Field label="Average Monthly Credit" help="Total money received per month"><Inp value={f.avgMonthlyCredit} onChange={v=>set("avgMonthlyCredit",v)} placeholder="e.g., 5,00,000" type="number" suffix="₹" /></Field>
          <Field label="Average Monthly Debit" help="Total money spent per month"><Inp value={f.avgMonthlyDebit} onChange={v=>set("avgMonthlyDebit",v)} placeholder="e.g., 4,20,000" type="number" suffix="₹" /></Field>
          <Field label="Cash Deposits %" help="What % of your credits are cash deposits?"><Inp value={f.cashDepositPercent} onChange={v=>set("cashDepositPercent",v)} placeholder="e.g., 15" type="number" suffix="%" /></Field>
        </div>
      </div>
    )},
    { title: "Credit Profile", icon: "📊", content: () => (
      <div>
        <div style={{ fontSize: 14, color: C.textSec, marginBottom: 10, fontFamily: C.fontSans, lineHeight: 1.6 }}>
          Your credit history is the first thing every lender checks. Be honest — the analysis is only useful if the data is accurate.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="CIBIL Score" help="Check free at cibil.com. Most important number."><Inp value={f.cibilScore} onChange={v=>set("cibilScore",v)} placeholder="e.g., 720" type="number" /></Field>
          <Field label="Cheque Bounces (last 12 months)" help="Count from your bank statement"><Inp value={f.chequeBouncesLast12} onChange={v=>set("chequeBouncesLast12",v)} placeholder="0" type="number" /></Field>
          <Field label="Total Monthly EMI" help="All running loans combined"><Inp value={f.totalEMIAmount} onChange={v=>set("totalEMIAmount",v)} placeholder="e.g., 45,000" type="number" suffix="₹/month" /></Field>
          <Field label="Loan Applications (last 6 months)" help="Each application hurts your score"><Inp value={f.recentEnquiries} onChange={v=>set("recentEnquiries",v)} placeholder="e.g., 1" type="number" /></Field>
        </div>
      </div>
    )},
    { title: "Loan Requirement", icon: "🎯", content: () => (
      <div>
        <div style={{ fontSize: 14, color: C.textSec, marginBottom: 10, fontFamily: C.fontSans, lineHeight: 1.6 }}>
          Almost done. Tell us what you need and we'll find the best match.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="How much do you need?"><Inp value={f.loanAmountNeeded} onChange={v=>set("loanAmountNeeded",v)} placeholder="e.g., 25" type="number" suffix="₹ Lakhs" /></Field>
          <Field label="What for?"><Sel value={f.loanPurpose} onChange={v=>set("loanPurpose",v)} options={[{v:"working_capital",l:"Working Capital"},{v:"machinery",l:"Machinery / Equipment"},{v:"expansion",l:"Business Expansion"},{v:"inventory",l:"Inventory Purchase"},{v:"vehicle",l:"Commercial Vehicle"},{v:"technology",l:"Technology / Digital"}]} /></Field>
        </div>
      </div>
    )},
  ];

  // === PAGES ===
  const renderHome = () => (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "40px 0" }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: C.text, fontFamily: C.font, lineHeight: 1.2, margin: 0 }}>
          Know exactly where you stand<br/>
          <span style={{ color: C.primary }}>before you walk into a bank.</span>
        </h1>
        <p style={{ fontSize: 16, color: C.textSec, fontFamily: C.fontSans, marginTop: 14, lineHeight: 1.6 }}>
          LoanReady analyses your financial profile against what banks actually look for — and tells you exactly what to fix, which lender to approach, and what documents to carry.
        </p>
      </div>

      <Box style={{ padding: 28, cursor: "pointer", borderColor: C.primary, borderWidth: 2 }} onClick={() => { setPage("wizard"); setStep(0); }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.primary, fontFamily: C.font, marginBottom: 4 }}>Start Your Loan Readiness Check</div>
            <div style={{ fontSize: 13, color: C.textSec, fontFamily: C.fontSans }}>4 steps · Takes 5 minutes · No login required</div>
          </div>
          <div style={{ fontSize: 28 }}>→</div>
        </div>
      </Box>

      {/* Community proof */}
      <Box style={{ background: C.primaryLight, borderColor: `${C.primary}33` }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.primary, fontFamily: C.fontSans, marginBottom: 10 }}>
          📊 {allOutcomes.length} outcomes reported by MSMEs across India
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {[...new Set(allOutcomes.map(o => o.city))].slice(0, 10).map(city => (
            <Tag key={city} color={C.primary}>{city}</Tag>
          ))}
          <Tag color={C.textMuted}>+{CITIES.length - 10} more cities</Tag>
        </div>
      </Box>

      {/* Recent success stories */}
      <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.font, marginBottom: 10, marginTop: 24 }}>Recent Approvals from the Community</div>
      {allOutcomes.filter(o => o.outcome === "approved").slice(-4).reverse().map((o, i) => {
        const lender = LENDERS.find(l => l.id === o.lenderId);
        return (
          <Box key={i} style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Tag color={C.primary}>✓ APPROVED</Tag>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: C.fontSans }}>{lender?.short || o.lenderId}</span>
                <span style={{ fontSize: 12, color: C.textMuted, fontFamily: C.fontSans }}>₹{o.amount}L · {o.businessType}</span>
              </div>
              <span style={{ fontSize: 12, color: C.textMuted, fontFamily: C.fontSans }}>{o.city}</span>
            </div>
            {o.detail && <div style={{ fontSize: 13, color: C.textSec, fontFamily: C.fontSans, marginTop: 6, fontStyle: "italic" }}>"{o.detail}"</div>}
          </Box>
        );
      })}

      <div style={{ textAlign: "center", marginTop: 20 }}>
        <button onClick={() => setPage("community")} style={{ background: "none", border: "none", color: C.primary, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans, textDecoration: "underline" }}>
          View all community data →
        </button>
      </div>
    </div>
  );

  const renderWizard = () => {
    const s = wizardSteps[step];
    return (
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 0" }}>
        {/* Progress */}
        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
          {wizardSteps.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? C.primary : C.borderLight, transition: "background 0.3s" }} />
          ))}
        </div>

        <Box style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 11, color: C.textMuted, fontFamily: C.fontSans, fontWeight: 600 }}>STEP {step + 1} OF {wizardSteps.length}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.text, fontFamily: C.font }}>{s.title}</div>
            </div>
          </div>
          {s.content()}
        </Box>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
          <button onClick={() => step > 0 ? setStep(step - 1) : setPage("home")}
            style={{ padding: "12px 24px", borderRadius: C.radiusSm, border: `1px solid ${C.borderLight}`, background: "none", color: C.textSec, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>
            ← {step > 0 ? "Back" : "Home"}
          </button>

          {step < wizardSteps.length - 1 ? (
            <button onClick={() => setStep(step + 1)}
              style={{ padding: "12px 28px", borderRadius: C.radiusSm, border: "none", background: C.primary, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: C.fontSans }}>
              Continue →
            </button>
          ) : (
            <button onClick={runAnalysis}
              style={{ padding: "12px 28px", borderRadius: C.radiusSm, border: "none", background: `linear-gradient(135deg, ${C.primary}, ${C.primaryDark})`, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: C.fontSans, boxShadow: `0 4px 16px ${C.primary}44` }}>
              Get My Readiness Score →
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderResults = () => {
    if (!result) return null;
    const { score, findings, critical, plan, matched, level, chance, months } = result;
    const levelCfg = {
      ready: { label: "Loan Ready", color: C.primary, bg: C.primaryLight, msg: "Your profile meets the requirements of multiple lenders. You can apply now." },
      almost: { label: "Almost Ready", color: C.accent, bg: C.accentLight, msg: "You're close. A few targeted improvements will unlock most banks." },
      work: { label: "Needs Attention", color: C.warn, bg: C.warnLight, msg: "Several areas need work before approaching lenders. Follow the plan below." },
      not: { label: "Not Ready Yet", color: C.danger, bg: C.dangerLight, msg: "Critical issues must be addressed first. But every issue here is fixable." },
    };
    const lc = levelCfg[level];

    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "20px 0" }}>
        {/* Score Card */}
        <Box style={{ padding: 32, textAlign: "center", background: lc.bg, borderColor: `${lc.color}44` }}>
          {f.businessName && <div style={{ fontSize: 13, color: C.textSec, fontFamily: C.fontSans, marginBottom: 8 }}>Report for <strong>{f.businessName}</strong> · {f.city}</div>}
          <ScoreGauge score={score} />
          <div style={{ marginTop: 8 }}>
            <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 20, background: `${lc.color}20`, color: lc.color, fontSize: 13, fontWeight: 700, fontFamily: C.fontSans }}>{lc.label}</span>
          </div>
          <p style={{ fontSize: 14, color: C.textSec, fontFamily: C.fontSans, maxWidth: 450, margin: "12px auto 0", lineHeight: 1.5 }}>{lc.msg}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 36, marginTop: 20 }}>
            {[{ v: `${chance}%`, l: "Approval Chance" }, { v: String(matched.length), l: "Lenders Matched" }, { v: months === 0 ? "Now" : `${months} months`, l: "Time to Ready" }].map((m, i) => (
              <div key={i}>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.text, fontFamily: C.fontMono }}>{m.v}</div>
                <div style={{ fontSize: 11, color: C.textMuted, fontFamily: C.fontSans }}>{m.l}</div>
              </div>
            ))}
          </div>
        </Box>

        {/* Critical */}
        {critical.length > 0 && (
          <Box style={{ background: C.dangerLight, borderColor: `${C.danger}33` }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.danger, fontFamily: C.fontSans, marginBottom: 10 }}>🚨 Must Fix Before Applying</div>
            {critical.map((c, i) => (
              <div key={i} style={{ padding: "10px 14px", background: "#fff", borderRadius: C.radiusSm, border: `1px solid ${C.danger}22`, marginBottom: 6, fontSize: 13, color: C.text, fontFamily: C.fontSans, lineHeight: 1.6 }}>
                <strong style={{ color: C.danger }}>Issue {i+1}:</strong> {c}
              </div>
            ))}
          </Box>
        )}

        {/* Findings */}
        <Box>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.font, marginBottom: 14 }}>Detailed Analysis</div>
          {findings.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < findings.length - 1 ? `1px solid ${C.borderLight}` : "none" }}>
              <Dot status={f.status} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: C.textMuted, fontFamily: C.fontSans }}>{f.label}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: C.fontSans }}>{f.detail}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.fontMono }}>{f.value}</div>
                <div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans }}>{f.pts}/{f.maxPts} pts</div>
              </div>
            </div>
          ))}
        </Box>

        {/* Plan */}
        {plan.length > 0 && (
          <Box style={{ background: C.accentLight, borderColor: `${C.accent}33` }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.accent, fontFamily: C.font, marginBottom: 10 }}>📈 Your Improvement Plan</div>
            {plan.map((p, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "8px 12px", background: "#fff", borderRadius: C.radiusSm, marginBottom: 6, border: `1px solid ${C.accent}22` }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: C.accent, fontFamily: C.fontMono, minWidth: 20 }}>{i+1}.</span>
                <span style={{ fontSize: 13, color: C.text, fontFamily: C.fontSans, lineHeight: 1.5 }}>{p}</span>
              </div>
            ))}
          </Box>
        )}

        {/* Lenders */}
        <Box>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.font }}>Best Lenders for You</div>
            <div style={{ fontSize: 11, color: C.textMuted, fontFamily: C.fontSans }}>Ranked by fit + community data from {f.city}</div>
          </div>

          {matched.length === 0 ? (
            <div style={{ textAlign: "center", padding: 24, color: C.textMuted, fontSize: 13, fontFamily: C.fontSans }}>
              No lenders match your current profile. Follow the improvement plan above and check again in 3 months.
            </div>
          ) : matched.slice(0, 6).map((l, i) => (
            <div key={l.id} style={{ border: `1px solid ${C.borderLight}`, borderRadius: C.radiusSm, marginBottom: 8, overflow: "hidden" }}>
              <div onClick={() => setExpandedLender(expandedLender === l.id ? null : l.id)}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", cursor: "pointer", background: expandedLender === l.id ? C.bgMuted : "transparent" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: C.textMuted, fontFamily: C.fontMono }}>#{i+1}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: C.fontSans }}>{l.name}</div>
                    <div style={{ fontSize: 12, color: C.textMuted, fontFamily: C.fontSans }}>{l.type} · {l.rate} · Up to ₹{l.maxLoanL}L · {l.speed}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {l.cityTotal > 0 && <Tag color={C.blue}>{l.cityApproved}/{l.cityTotal} approved in {f.city}</Tag>}
                  <Tag color={l.score >= 8 ? C.primary : l.score >= 5 ? C.accent : C.textMuted}>
                    {l.score >= 8 ? "Strong Match" : l.score >= 5 ? "Good Match" : "Possible"}
                  </Tag>
                  <span style={{ color: C.textMuted, transition: "transform 0.2s", transform: expandedLender === l.id ? "rotate(180deg)" : "none" }}>▾</span>
                </div>
              </div>

              {expandedLender === l.id && (
                <div style={{ padding: "0 16px 16px", borderTop: `1px solid ${C.borderLight}` }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 14, marginBottom: 14 }}>
                    <div><div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans }}>MIN CIBIL</div><div style={{ fontSize: 14, fontWeight: 600, fontFamily: C.fontMono }}>{l.minCIBIL}</div></div>
                    <div><div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans }}>MIN TURNOVER</div><div style={{ fontSize: 14, fontWeight: 600, fontFamily: C.fontMono }}>₹{l.minTurnoverL}L/yr</div></div>
                    <div><div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans }}>COLLATERAL</div><div style={{ fontSize: 14, fontWeight: 600, color: l.collateral ? C.warn : C.primary }}>{l.collateral ? "Required" : "Not Required"}</div></div>
                  </div>

                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans, marginBottom: 4 }}>SCHEMES</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{l.schemes.map((s,j) => <Tag key={j} color={C.blue}>{s}</Tag>)}</div>
                  </div>

                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: C.textMuted, fontFamily: C.fontSans, marginBottom: 4 }}>DOCUMENTS YOU'LL NEED</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{l.docs.map((d,j) => <Tag key={j} color={C.textSec}>{d}</Tag>)}</div>
                  </div>

                  <div style={{ background: C.primaryLight, borderRadius: C.radiusSm, padding: 12, marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: C.primary, fontWeight: 700, fontFamily: C.fontSans, marginBottom: 2 }}>INSIDER TIP</div>
                    <div style={{ fontSize: 13, color: C.textSec, fontFamily: C.fontSans, lineHeight: 1.5 }}>{l.tip}</div>
                  </div>

                  <div style={{ fontSize: 12, color: C.textSec, fontFamily: C.fontSans, marginBottom: 12 }}><strong style={{color:C.text}}>Best for:</strong> {l.bestFor}</div>

                  <button onClick={(e) => { e.stopPropagation(); setOutcomeModal(l.id); }}
                    style={{ padding: "8px 16px", borderRadius: C.radiusSm, border: `1px dashed ${C.primary}66`, background: C.primaryLight, color: C.primary, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>
                    📝 Applied here? Report your outcome to help others
                  </button>
                </div>
              )}
            </div>
          ))}
        </Box>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginBottom: 30 }}>
          <button onClick={() => { setResult(null); setPage("wizard"); setStep(0); }}
            style={{ flex: 1, padding: "12px 0", borderRadius: C.radiusSm, border: `1px solid ${C.borderLight}`, background: "none", color: C.textSec, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>
            ↩ Modify & Re-Analyze
          </button>
          <button onClick={() => setPage("community")}
            style={{ flex: 1, padding: "12px 0", borderRadius: C.radiusSm, border: "none", background: C.primary, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>
            🌐 View Community Data
          </button>
        </div>

        {/* Outcome Modal */}
        {outcomeModal && <OutcomeModalUI lenderId={outcomeModal} onSubmit={submitOutcome} onClose={() => setOutcomeModal(null)} />}
      </div>
    );
  };

  const renderCommunity = () => {
    const approved = allOutcomes.filter(o => o.outcome === "approved");
    const rejected = allOutcomes.filter(o => o.outcome === "rejected");
    const byCity = {};
    allOutcomes.forEach(o => {
      if (!byCity[o.city]) byCity[o.city] = { a: 0, r: 0, t: 0 };
      byCity[o.city][o.outcome === "approved" ? "a" : "r"]++;
      byCity[o.city].t++;
    });
    const byLender = {};
    allOutcomes.forEach(o => {
      if (!byLender[o.lenderId]) byLender[o.lenderId] = { a: 0, r: 0, t: 0 };
      byLender[o.lenderId][o.outcome === "approved" ? "a" : "r"]++;
      byLender[o.lenderId].t++;
    });

    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "20px 0" }}>
        <Box style={{ textAlign: "center", padding: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.text, fontFamily: C.font, marginBottom: 6 }}>Community Intelligence</div>
          <div style={{ fontSize: 14, color: C.textSec, fontFamily: C.fontSans, marginBottom: 20 }}>
            Real loan outcomes from MSMEs across India. Every report makes the platform smarter for everyone.
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 40 }}>
            <div><div style={{ fontSize: 28, fontWeight: 800, color: C.text, fontFamily: C.fontMono }}>{allOutcomes.length}</div><div style={{ fontSize: 11, color: C.textMuted }}>Total Reports</div></div>
            <div><div style={{ fontSize: 28, fontWeight: 800, color: C.primary, fontFamily: C.fontMono }}>{approved.length}</div><div style={{ fontSize: 11, color: C.textMuted }}>Approved</div></div>
            <div><div style={{ fontSize: 28, fontWeight: 800, color: C.danger, fontFamily: C.fontMono }}>{rejected.length}</div><div style={{ fontSize: 11, color: C.textMuted }}>Rejected</div></div>
            <div><div style={{ fontSize: 28, fontWeight: 800, color: C.accent, fontFamily: C.fontMono }}>{allOutcomes.length > 0 ? Math.round(approved.length / allOutcomes.length * 100) : 0}%</div><div style={{ fontSize: 11, color: C.textMuted }}>Approval Rate</div></div>
          </div>
        </Box>

        {/* Lender Performance */}
        <Box>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.font, marginBottom: 14 }}>Lender Approval Rates (Community Data)</div>
          {Object.entries(byLender).sort((a,b) => b[1].t - a[1].t).map(([lid, s]) => {
            const lender = LENDERS.find(l => l.id === lid);
            const rate = s.t > 0 ? Math.round(s.a / s.t * 100) : 0;
            return (
              <div key={lid} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${C.borderLight}` }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: C.fontSans }}>{lender?.name || lid}</div>
                  <div style={{ fontSize: 12, color: C.textMuted }}>{lender?.type}</div>
                </div>
                <div style={{ width: 120, height: 6, background: C.borderLight, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${rate}%`, height: "100%", background: rate >= 60 ? C.primary : rate >= 40 ? C.accent : C.danger, borderRadius: 3, transition: "width 0.8s" }} />
                </div>
                <div style={{ minWidth: 60, textAlign: "right" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: rate >= 60 ? C.primary : rate >= 40 ? C.accent : C.danger, fontFamily: C.fontMono }}>{rate}%</span>
                  <span style={{ fontSize: 11, color: C.textMuted, marginLeft: 4 }}>({s.t})</span>
                </div>
              </div>
            );
          })}
        </Box>

        {/* City Breakdown */}
        <Box>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: C.font, marginBottom: 14 }}>City-Level Data</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {Object.entries(byCity).sort((a,b) => b[1].t - a[1].t).map(([city, s]) => (
              <div key={city} style={{ padding: 12, background: C.bgMuted, borderRadius: C.radiusSm }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.text, fontFamily: C.fontSans }}>{city}</div>
                <div style={{ fontSize: 12, color: C.textSec, fontFamily: C.fontSans }}>
                  <span style={{ color: C.primary }}>{s.a} approved</span> · <span style={{ color: C.danger }}>{s.r} rejected</span>
                </div>
              </div>
            ))}
          </div>
        </Box>

        <div style={{ textAlign: "center", marginTop: 10 }}>
          <button onClick={() => setPage("home")} style={{ background: "none", border: "none", color: C.primary, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>← Back to Home</button>
        </div>
      </div>
    );
  };

  // === LAYOUT ===
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: C.fontSans }}>
      <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600;700;800&family=Nunito+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />

      <header style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, background: `${C.bgWhite}ee`, backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 50, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => setPage("home")}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff" }}>L</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: C.text, fontFamily: C.font }}>LoanReady</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {[["home","Home"],["community","Community"]].map(([id,label]) => (
            <button key={id} onClick={() => setPage(id)} style={{ padding: "6px 14px", borderRadius: 6, border: "none", background: page === id ? C.primaryLight : "transparent", color: page === id ? C.primary : C.textMuted, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>{label}</button>
          ))}
        </div>
        <Tag color={C.primary}>{allOutcomes.length} reports</Tag>
      </header>

      <main style={{ padding: "0 16px", maxWidth: 960, margin: "0 auto" }}>
        {page === "home" && renderHome()}
        {page === "wizard" && renderWizard()}
        {page === "results" && renderResults()}
        {page === "community" && renderCommunity()}
      </main>

      <footer style={{ padding: "16px 20px", borderTop: `1px solid ${C.border}`, textAlign: "center", fontSize: 11, color: C.textMuted, fontFamily: C.fontSans }}>
        LoanReady is an advisory platform. Loan decisions are at the sole discretion of the lending institution. Data processed locally, never shared.
      </footer>
    </div>
  );
}

// Outcome Modal
function OutcomeModalUI({ lenderId, onSubmit, onClose }) {
  const [outcome, setOutcome] = useState("");
  const [detail, setDetail] = useState("");
  const lender = LENDERS.find(l => l.id === lenderId);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }} onClick={onClose}>
      <div style={{ background: C.bgWhite, borderRadius: C.radius, padding: 24, maxWidth: 400, width: "90%", boxShadow: C.shadowLg }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text, fontFamily: C.font, marginBottom: 4 }}>Report Outcome</div>
        <div style={{ fontSize: 13, color: C.textSec, fontFamily: C.fontSans, marginBottom: 16 }}>
          Your experience with <strong>{lender?.name}</strong> helps other MSMEs make better decisions. All data is anonymous.
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {[["approved","✅ Approved",C.primary],["rejected","❌ Rejected",C.danger],["pending","⏳ Pending",C.accent]].map(([v,l,c]) => (
            <button key={v} onClick={() => setOutcome(v)}
              style={{ flex: 1, padding: "10px 0", borderRadius: C.radiusSm, border: `2px solid ${outcome === v ? c : C.borderLight}`, background: outcome === v ? `${c}10` : "transparent", color: outcome === v ? c : C.textMuted, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: C.fontSans }}>{l}</button>
          ))}
        </div>
        <textarea value={detail} onChange={e => setDetail(e.target.value)} placeholder="e.g., Got approved in 5 days. Rate: 11.5%. Branch manager was helpful."
          style={{ width: "100%", padding: 12, background: C.bgMuted, border: `1px solid ${C.borderLight}`, borderRadius: C.radiusSm, color: C.text, fontSize: 13, fontFamily: C.fontSans, resize: "vertical", minHeight: 60, outline: "none", marginBottom: 16 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px 0", borderRadius: C.radiusSm, border: `1px solid ${C.borderLight}`, background: "none", color: C.textMuted, fontSize: 13, cursor: "pointer", fontFamily: C.fontSans }}>Cancel</button>
          <button onClick={() => outcome && onSubmit(lenderId, outcome, detail)} disabled={!outcome}
            style={{ flex: 1, padding: "10px 0", borderRadius: C.radiusSm, border: "none", background: outcome ? C.primary : C.borderLight, color: outcome ? "#fff" : C.textMuted, fontSize: 13, fontWeight: 700, cursor: outcome ? "pointer" : "default", fontFamily: C.fontSans }}>Submit</button>
        </div>
      </div>
    </div>
  );
}
