import { useState, useEffect, useCallback } from "react";
const API_BASE  = "http://localhost:8000/api";
const MEDIA_BASE = "http://localhost:8000";  
const MOCK_VISITORS = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  full_name: ["Alice Mwangi", "Brian Otieno", "Carol Njoki", "David Kamau", "Esther Wanjiku", "Frank Odhiambo"][i % 6],
  phone_number: `+254${700000000 + i}`,
  department: ["HR", "Finance", "IT", "Security", "Operations", "Legal"][i % 6],
  purpose_of_visit: ["Meeting", "Delivery", "Interview", "Maintenance", "Audit", "Training"][i % 6],
  id_number: `ID${10000 + i}`,
  visitor_type: i % 4 === 0 ? "contractor" : i % 4 === 1 ? "supplier" : "guest",
  tools_carried: i % 4 === 0 ? "Laptop, Toolbox" : null,
  company_name: i % 4 === 1 ? "Acme Supplies Ltd" : "",
  delivery_note_number: i % 4 === 1 ? `DN-${2000 + i}` : "",
  invoice_number: i % 4 === 1 ? `INV-${3000 + i}` : "",
  lpo_number: i % 4 === 1 ? `LPO-${4000 + i}` : "",
  supplier_notes: i % 4 === 1 ? "Deliver to stores" : "",
  has_car: i % 2 === 0,
  car_plate_image: null,
  status: ["pending", "entered", "closed"][i % 3],
  created_at: new Date(Date.now() - i * 3600000 * 4).toISOString(),
  closed_at: i % 3 === 2 ? new Date(Date.now() - i * 3600000 * 2).toISOString() : null,
  guard_note: i % 4 === 0 ? "Verified ID at gate" : "",
  guard: { username: ["guard_james", "guard_mary", "guard_peter"][i % 3] },
}));

const fmt = (iso) => {
  if (!iso) return "\u2014";
  return new Date(iso).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
};
const fmtDate = (iso) => {
  if (!iso) return "\u2014";
  return new Date(iso).toLocaleDateString("en-KE", { dateStyle: "medium" });
};

const STATUS_META = {
  pending: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  icon: "\u23f3", label: "Pending" },
  entered: { color: "#10b981", bg: "rgba(16,185,129,0.12)",  icon: "\u2705", label: "Entered" },
  closed:  { color: "#64748b", bg: "rgba(100,116,139,0.12)", icon: "\ud83d\udd12", label: "Closed"  },
};
const G = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink:    #0d0f14;
    --paper:  #f5f4ef;
    --card:   #ffffff;
    --muted:  #8b9098;
    --border: #e2e1dc;
    --accent: #c84b31;
    --accent2: #1d3557;
    --green:  #10b981;
    --amber:  #f59e0b;
    --slate:  #64748b;
    --supplier: #7c3aed;
    --radius: 14px;
    --shadow: 0 2px 16px rgba(13,15,20,0.07);
    --shadow-md: 0 8px 32px rgba(13,15,20,0.12);
  }
  body { font-family: 'DM Sans', sans-serif; background: var(--paper); color: var(--ink); min-height:100vh; }
  .portal-root { display: flex; min-height: 100vh; }
  /* ── SIDEBAR ── */
  .sidebar {
    width: 240px; flex-shrink: 0;
    background: var(--accent2);
    display: flex; flex-direction: column;
    padding: 0;
    position: sticky; top: 0; height: 100vh;
    overflow: hidden;
  }
  .sidebar-brand {
    padding: 28px 24px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .brand-badge {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: 'Syne', sans-serif; font-weight: 800; font-size: 17px;
    color: #fff; letter-spacing: -0.3px;
  }
  .brand-dot {
    width: 34px; height: 34px; border-radius: 9px;
    background: var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-size: 17px;
  }
  .brand-sub { font-size: 10px; color: rgba(255,255,255,0.4); font-weight: 300; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 4px; padding-left: 44px; }

  .sidebar-nav { flex: 1; padding: 20px 12px; display: flex; flex-direction: column; gap: 4px; }
  .nav-section-label { font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.3); font-weight: 500; padding: 12px 12px 6px; }
  .nav-item {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 14px; border-radius: 9px; cursor: pointer;
    font-size: 13.5px; font-weight: 400; color: rgba(255,255,255,0.6);
    transition: all 0.18s; letter-spacing: 0.1px;
    border: none; background: none; width: 100%; text-align: left;
  }
  .nav-item:hover { background: rgba(255,255,255,0.07); color: #fff; }
  .nav-item.active { background: var(--accent); color: #fff; font-weight: 500; }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; }

  .sidebar-footer { padding: 20px 16px; border-top: 1px solid rgba(255,255,255,0.08); }
  .user-chip { display: flex; align-items: center; gap: 10px; }
  .user-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: var(--accent); display: flex; align-items:center; justify-content:center;
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; color: #fff;
  }
  .user-info { flex: 1; }
  .user-name { font-size: 12.5px; color: #fff; font-weight: 500; }
  .user-role { font-size: 10px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1px; }

  /* ── MAIN ── */
  .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

  .topbar {
    background: var(--card); border-bottom: 1px solid var(--border);
    padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 10;
  }
  .topbar-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 20px; letter-spacing: -0.4px; }
  .topbar-right { display: flex; align-items: center; gap: 14px; }
  .topbar-time { font-size: 12px; color: var(--muted); font-weight: 300; }
  .refresh-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: 8px;
    background: var(--accent2); color: #fff;
    border: none; cursor: pointer; font-size: 12px; font-family: inherit; font-weight: 500;
    transition: opacity 0.18s;
  }
  .refresh-btn:hover { opacity: 0.85; }

  .content { flex: 1; padding: 28px 32px; overflow-y: auto; }

  /* ── STAT CARDS ── */
  .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card {
    background: var(--card); border-radius: var(--radius);
    padding: 22px 24px; border: 1px solid var(--border);
    position: relative; overflow: hidden;
    transition: box-shadow 0.18s;
  }
  .stat-card:hover { box-shadow: var(--shadow-md); }
  .stat-card-accent { position: absolute; top: 0; left: 0; width: 4px; height: 100%; border-radius: 4px 0 0 4px; }
  .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: var(--muted); font-weight: 500; margin-bottom: 10px; }
  .stat-value { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 36px; letter-spacing: -1px; line-height: 1; }
  .stat-sub { font-size: 11.5px; color: var(--muted); margin-top: 6px; }
  .stat-icon { position: absolute; right: 20px; top: 50%; transform: translateY(-50%); font-size: 38px; opacity: 0.07; }

  /* ── FILTER BAR ── */
  .filter-bar {
    background: var(--card); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 16px 20px;
    display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
    margin-bottom: 20px;
  }
  .filter-group { display: flex; align-items: center; gap: 8px; }
  .filter-label { font-size: 11px; font-weight: 500; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; white-space: nowrap; }
  .filter-input, .filter-select {
    height: 36px; border: 1.5px solid var(--border); border-radius: 8px;
    padding: 0 12px; font-size: 13px; font-family: inherit;
    background: var(--paper); color: var(--ink); outline: none;
    transition: border-color 0.18s;
  }
  .filter-input:focus, .filter-select:focus { border-color: var(--accent2); }
  .filter-search { width: 220px; }
  .filter-divider { width: 1px; height: 28px; background: var(--border); }
  .filter-pill {
    height: 36px; padding: 0 16px; border-radius: 20px; border: 1.5px solid var(--border);
    font-size: 12.5px; font-weight: 500; cursor: pointer; font-family: inherit;
    background: transparent; color: var(--muted); transition: all 0.15s;
  }
  .filter-pill:hover { border-color: var(--accent2); color: var(--accent2); }
  .filter-pill.active { background: var(--accent2); border-color: var(--accent2); color: #fff; }
  .clear-btn {
    margin-left: auto; padding: 7px 14px; border-radius: 8px;
    font-size: 12px; font-family: inherit; font-weight: 500;
    background: none; border: 1.5px solid var(--border); color: var(--muted);
    cursor: pointer; transition: all 0.15s;
  }
  .clear-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* ── TABLE ── */
  .table-wrap { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  .table-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .table-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px; }
  .table-count { font-size: 12px; color: var(--muted); }
  table { width: 100%; border-collapse: collapse; }
  thead tr { background: var(--paper); }
  thead th { padding: 11px 16px; text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); font-weight: 600; white-space: nowrap; border-bottom: 1px solid var(--border); }
  tbody tr { border-bottom: 1px solid var(--border); transition: background 0.12s; cursor: pointer; }
  tbody tr:last-child { border-bottom: none; }
  tbody tr:hover { background: rgba(29,53,87,0.03); }
  td { padding: 13px 16px; font-size: 13px; vertical-align: middle; }

  .visitor-cell { display: flex; align-items: center; gap: 10px; }
  .visitor-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: var(--accent2); color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 12px;
    flex-shrink: 0;
  }
  .visitor-name { font-weight: 500; font-size: 13.5px; }
  .visitor-phone { font-size: 11px; color: var(--muted); }

  .badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
  }
  .badge-dot { width: 6px; height: 6px; border-radius: 50%; }
  .type-badge {
    padding: 3px 9px; border-radius: 6px; font-size: 10.5px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.5px;
  }
  .type-guest { background: rgba(29,53,87,0.1); color: var(--accent2); }
  .type-contractor { background: rgba(200,75,49,0.1); color: var(--accent); }
  .type-supplier { background: rgba(124,58,237,0.1); color: var(--supplier); }

  .car-icon { font-size: 16px; }
  .action-btn {
    padding: 5px 12px; border-radius: 7px; font-size: 11.5px; font-weight: 500; font-family: inherit;
    border: 1.5px solid var(--border); background: none; color: var(--accent2); cursor: pointer;
    transition: all 0.15s;
  }
  .action-btn:hover { background: var(--accent2); color: #fff; border-color: var(--accent2); }

  /* ── PAGINATION ── */
  .pagination { padding: 14px 20px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .page-info { font-size: 12px; color: var(--muted); }
  .page-btns { display: flex; gap: 6px; }
  .page-btn {
    width: 32px; height: 32px; border-radius: 7px; border: 1.5px solid var(--border);
    background: none; cursor: pointer; font-family: inherit; font-size: 13px;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .page-btn:hover, .page-btn.active { background: var(--accent2); color: #fff; border-color: var(--accent2); }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(13,15,20,0.55);
    display: flex; align-items: center; justify-content: center; z-index: 100;
    padding: 24px; backdrop-filter: blur(3px);
    animation: fadeIn 0.18s;
  }
  @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
  .modal {
    background: var(--card); border-radius: 18px; width: 100%; max-width: 680px;
    max-height: 90vh; overflow-y: auto;
    box-shadow: 0 24px 80px rgba(13,15,20,0.25);
    animation: slideUp 0.22s cubic-bezier(0.4,0,0.2,1);
  }
  @keyframes slideUp { from { transform: translateY(24px); opacity:0 } to { transform: translateY(0); opacity:1 } }
  .modal-header {
    padding: 24px 28px 0;
    display: flex; align-items: flex-start; justify-content: space-between;
  }
  .modal-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; letter-spacing: -0.5px; }
  .modal-subtitle { font-size: 13px; color: var(--muted); margin-top: 3px; }
  .modal-close {
    width: 34px; height: 34px; border-radius: 50%; border: 1.5px solid var(--border);
    background: none; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center;
    color: var(--muted); transition: all 0.15s; flex-shrink: 0;
  }
  .modal-close:hover { background: var(--ink); color: #fff; border-color: var(--ink); }
  .modal-body { padding: 24px 28px 28px; }
  .modal-status-bar {
    border-radius: 10px; padding: 14px 18px; margin-bottom: 22px;
    display: flex; align-items: center; gap: 12px;
  }
  .modal-status-icon { font-size: 22px; }
  .modal-status-text { font-weight: 600; font-size: 14px; }
  .modal-status-time { font-size: 12px; opacity: 0.7; }

  .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .detail-item { }
  .detail-item.full { grid-column: span 2; }
  .detail-key { font-size: 10.5px; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); font-weight: 600; margin-bottom: 4px; }
  .detail-val { font-size: 13.5px; font-weight: 400; color: var(--ink); }

  .plate-img-wrap { margin-top: 18px; }
  .plate-img-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); font-weight: 600; margin-bottom: 8px; }
  .plate-img {
    border-radius: 10px; overflow: hidden; border: 2px solid var(--border);
    max-width: 340px;
  }
  .plate-img img { width: 100%; display: block; }
  .plate-placeholder {
    background: var(--paper); border-radius: 10px; border: 2px dashed var(--border);
    padding: 24px; text-align: center; color: var(--muted); font-size: 13px; max-width: 340px;
  }
  .modal-divider { height: 1px; background: var(--border); margin: 20px 0; }

  .supplier-section-title {
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px;
    color: var(--supplier); text-transform: uppercase; letter-spacing: 1px;
    margin-bottom: 14px;
  }

  /* ── DASHBOARD CHARTS ── */
  .chart-row { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; margin-bottom: 20px; }
  .chart-card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 22px 24px; }
  .chart-heading { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px; margin-bottom: 18px; }
  .bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 120px; }
  .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar { width: 100%; border-radius: 5px 5px 0 0; transition: height 0.5s cubic-bezier(0.4,0,0.2,1); min-width: 18px; }
  .bar-label { font-size: 9.5px; color: var(--muted); font-weight: 500; }
  .bar-val { font-size: 10px; font-weight: 600; color: var(--ink); }

  .donut-wrap { display: flex; align-items: center; gap: 24px; }
  .donut-legend { display: flex; flex-direction: column; gap: 10px; }
  .legend-item { display: flex; align-items: center; gap: 8px; }
  .legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink:0; }
  .legend-text { font-size: 12.5px; }
  .legend-val { font-weight: 600; font-size: 13px; }

  .empty-state { text-align: center; padding: 56px 20px; color: var(--muted); }
  .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.4; }
  .empty-text { font-size: 14px; }

  /* ── LOGIN SCREEN ── */
  .login-wrap {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    background: var(--accent2);
  }
  .login-card {
    background: var(--card); border-radius: 20px; padding: 44px 40px;
    width: 380px; box-shadow: 0 32px 80px rgba(13,15,20,0.28);
  }
  .login-logo {
    display: flex; align-items: center; gap: 12px;
    margin-bottom: 32px;
  }
  .login-logo-dot {
    width: 42px; height: 42px; border-radius: 11px;
    background: var(--accent); display: flex; align-items: center; justify-content: center;
    font-size: 20px;
  }
  .login-logo-text { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.4px; color: var(--ink); }
  .login-logo-sub { font-size: 11px; color: var(--muted); letter-spacing: 1.5px; text-transform: uppercase; }
  .login-heading { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 22px; letter-spacing: -0.4px; margin-bottom: 6px; }
  .login-sub { font-size: 13px; color: var(--muted); margin-bottom: 28px; }
  .login-field { margin-bottom: 18px; }
  .login-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); font-weight: 600; margin-bottom: 7px; display: block; }
  .login-input {
    width: 100%; height: 42px; border: 1.5px solid var(--border); border-radius: 9px;
    padding: 0 14px; font-size: 14px; font-family: inherit;
    background: var(--paper); color: var(--ink); outline: none;
    transition: border-color 0.18s;
  }
  .login-input:focus { border-color: var(--accent2); }
  .login-error {
    background: rgba(200,75,49,0.08); border: 1px solid rgba(200,75,49,0.25);
    border-radius: 8px; padding: 10px 14px;
    font-size: 12.5px; color: var(--accent); margin-bottom: 18px;
  }
  .login-btn {
    width: 100%; height: 44px; border-radius: 10px; border: none;
    background: var(--accent2); color: #fff;
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px;
    cursor: pointer; transition: opacity 0.18s; letter-spacing: 0.2px;
  }
  .login-btn:hover { opacity: 0.88; }
  .login-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  /* ── LOGOUT BUTTON ── */
  .logout-btn {
    margin-top: 12px; width: 100%; height: 32px; border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.15); background: none;
    color: rgba(255,255,255,0.45); font-family: inherit; font-size: 11.5px;
    font-weight: 500; cursor: pointer; letter-spacing: 0.3px;
    transition: all 0.18s; display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .logout-btn:hover { background: rgba(200,75,49,0.25); border-color: var(--accent); color: #fff; }

  @media (max-width: 900px) {
    .stats-row { grid-template-columns: repeat(2, 1fr); }
    .chart-row { grid-template-columns: 1fr; }
    .detail-grid { grid-template-columns: 1fr; }
    .detail-item.full { grid-column: span 1; }
    .sidebar { width: 64px; }
    .brand-badge span, .brand-sub, .nav-item span, .sidebar-footer .user-info { display: none; }
    .nav-item { justify-content: center; }
    .content { padding: 20px 16px; }
    .topbar { padding: 0 16px; }
    .login-card { width: 92vw; padding: 32px 24px; }
  }
`;
function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <div style={{ color: "var(--muted)", fontSize: 13 }}>No data</div>;
  let offset = 0;
  const R = 52, cx = 60, cy = 60, stroke = 18;
  const circumference = 2 * Math.PI * R;
  const slices = data.map((d) => {
    const pct = d.value / total;
    const dash = pct * circumference;
    const gap = circumference - dash;
    const slice = { ...d, dash, gap, offset };
    offset += dash;
    return slice;
  });
  return (
    <div className="donut-wrap">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        {slices.map((s) => (
          <circle key={s.label} cx={cx} cy={cy} r={R}
            fill="none" stroke={s.color} strokeWidth={stroke}
            strokeDasharray={`${s.dash} ${s.gap}`}
            strokeDashoffset={-s.offset + circumference * 0.25}
            style={{ transition: "stroke-dasharray 0.6s" }}
          />
        ))}
        <text x={cx} y={cy + 5}  textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="Syne,sans-serif" fill="var(--ink)">{total}</text>
        <text x={cx} y={cy + 18} textAnchor="middle" fontSize="8"  fill="var(--muted)" fontFamily="DM Sans,sans-serif">TOTAL</text>
      </svg>
      <div className="donut-legend">
        {slices.map((s) => (
          <div key={s.label} className="legend-item">
            <div className="legend-dot" style={{ background: s.color }} />
            <span className="legend-text">{s.label}</span>
            <span className="legend-val" style={{ marginLeft: 6, color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoginScreen({ onLogin, error, loading }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleKey = (e) => {
    if (e.key === "Enter" && username && password) onLogin(username, password);
  };

  return (
    <>
      <style>{G}</style>
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-dot">{"\ud83c\udfe2"}</div>
            <div>
              <div className="login-logo-text">VisitorPass</div>
              <div className="login-logo-sub">HR Portal</div>
            </div>
          </div>

          <div className="login-heading">Welcome back</div>
          <div className="login-sub">Sign in with your HR account to continue.</div>
          {error && <div className="login-error">{"\u26a0"} {error}</div>}

          <div className="login-field">
            <label className="login-label">Username</label>
            <input
              className="login-input"
              placeholder="e.g. hr_manager"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
          </div>

          <div className="login-field">
            <label className="login-label">Password</label>
            <input
              className="login-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKey}
            />
          </div>

          <button
            className="login-btn"
            disabled={loading || !username || !password}
            onClick={() => onLogin(username, password)}
          >
            {loading ? "Signing in\u2026" : "Sign In"}
          </button>
        </div>
      </div>
    </>
  );
}

export default function HRVisitorPortal() {
  const [page, setPage] = useState("dashboard");
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PER_PAGE = 10;
  const [hrUser, setHrUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem("hr_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginError, setLoginError]   = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const handleHrLogin = async (username, password) => {
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await fetch(`${API_BASE}/hr-login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem("hr_user", JSON.stringify(data));
        setHrUser(data);
      } else {
        setLoginError(data.message || "Invalid username or password.");
      }
    } catch {
      setLoginError("Could not reach the server. Is Django running?");
    } finally {
      setLoginLoading(false);
    }
  };
  const handleLogout = () => {
    sessionStorage.removeItem("hr_user");
    setHrUser(null);
    setVisitors([]);
  };

  const loadVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/visitors-list/`);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setVisitors(Array.isArray(data) ? data : (data.results || []));
    } catch {
      setVisitors(MOCK_VISITORS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hrUser) loadVisitors();
  }, [hrUser, loadVisitors]);
  if (!hrUser) {
    return (
      <LoginScreen
        onLogin={handleHrLogin}
        error={loginError}
        loading={loginLoading}
      />
    );
  }
  const filtered = visitors.filter((v) => {
    if (statusFilter !== "all" && v.status !== statusFilter) return false;
    if (typeFilter !== "all" && v.visitor_type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !v.full_name?.toLowerCase().includes(q) &&
        !v.phone_number?.includes(q) &&
        !v.department?.toLowerCase().includes(q) &&
        !v.id_number?.toLowerCase().includes(q) &&
        !v.company_name?.toLowerCase().includes(q)
      ) return false;
    }
    if (dateFrom && new Date(v.created_at) < new Date(dateFrom)) return false;
    if (dateTo) {
      const dt = new Date(dateTo); dt.setHours(23, 59, 59);
      if (new Date(v.created_at) > dt) return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const stats = {
    total:   visitors.length,
    pending: visitors.filter((v) => v.status === "pending").length,
    entered: visitors.filter((v) => v.status === "entered").length,
    closed:  visitors.filter((v) => v.status === "closed").length,
  };

  const barData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString("en-KE", { weekday: "short" });
    const count = visitors.filter((v) => new Date(v.created_at).toDateString() === d.toDateString()).length;
    return { label, count };
  });
  const maxBar = Math.max(...barData.map((b) => b.count), 1);
  const initials = (name) =>
    (name || "??").split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();

  const clearFilters = () => {
    setSearch(""); setStatusFilter("all"); setTypeFilter("all");
    setDateFrom(""); setDateTo(""); setCurrentPage(1);
  };

  const avatarBg = (type) => {
    if (type === "contractor") return "var(--accent)";
    if (type === "supplier")   return "var(--supplier)";
    return "var(--accent2)";
  };

  const navItems = [
    { id: "dashboard", icon: "\u2b1b", label: "Dashboard" },
    { id: "visitors",  icon: "\ud83d\udc65", label: "All Visitors" },
  ];
  return (
    <>
      <style>{G}</style>
      <div className="portal-root">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-badge">
              <div className="brand-dot">{"\ud83c\udfe2"}</div>
              <span>VisitorPass</span>
            </div>
            <div className="brand-sub">HR Portal</div>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section-label">Navigation</div>
            {navItems.map((n) => (
              <button
                key={n.id}
                className={`nav-item ${page === n.id ? "active" : ""}`}
                onClick={() => setPage(n.id)}
              >
                <span className="nav-icon">{n.icon}</span>
                <span>{n.label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="user-chip">
              <div className="user-avatar">
                {hrUser.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="user-info">
                <div className="user-name">{hrUser.username}</div>
                <div className="user-role">HR Staff</div>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              {"\u238b"} Sign Out
            </button>
          </div>
        </aside>
        <div className="main">
          <div className="topbar">
            <div className="topbar-title">
              {page === "dashboard" ? "Dashboard Overview" : "Visitor Records"}
            </div>
            <div className="topbar-right">
              <div className="topbar-time">
                {new Date().toLocaleDateString("en-KE", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </div>
              <button className="refresh-btn" onClick={loadVisitors} disabled={loading}>
                {loading ? "Loading\u2026" : "\u21bb Refresh"}
              </button>
            </div>
          </div>

          <div className="content">
            {page === "dashboard" && (
              <>
                {/* Stat Cards */}
                <div className="stats-row">
                  {[
                    { label: "Total Visitors", value: stats.total,   color: "var(--accent2)", icon: "\ud83d\udc65", sub: "All time" },
                    { label: "Pending",         value: stats.pending, color: "var(--amber)",  icon: "\u23f3", sub: "Awaiting entry" },
                    { label: "Entered",          value: stats.entered, color: "var(--green)",  icon: "\u2705", sub: "Currently inside" },
                    { label: "Closed",           value: stats.closed,  color: "var(--slate)",  icon: "\ud83d\udd12", sub: "Completed visits" },
                  ].map((s) => (
                    <div key={s.label} className="stat-card">
                      <div className="stat-card-accent" style={{ background: s.color }} />
                      <div className="stat-label">{s.label}</div>
                      <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                      <div className="stat-sub">{s.sub}</div>
                      <div className="stat-icon">{s.icon}</div>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div className="chart-row">
                  <div className="chart-card">
                    <div className="chart-heading">Visitors — Last 7 Days</div>
                    <div className="bar-chart">
                      {barData.map((b) => (
                        <div key={b.label} className="bar-col">
                          <div className="bar-val">{b.count || ""}</div>
                          <div className="bar" style={{ height: `${(b.count / maxBar) * 90}px`, background: "var(--accent2)" }} />
                          <div className="bar-label">{b.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="chart-card">
                    <div className="chart-heading">Status Breakdown</div>
                    <DonutChart data={[
                      { label: "Pending", value: stats.pending, color: "#f59e0b" },
                      { label: "Entered", value: stats.entered, color: "#10b981" },
                      { label: "Closed",  value: stats.closed,  color: "#64748b" },
                    ]} />
                  </div>
                </div>

                {/* Recent Visitors Table */}
                <div className="table-wrap">
                  <div className="table-header">
                    <div className="table-title">Recent Visitors</div>
                    <button className="action-btn" onClick={() => setPage("visitors")}>View All →</button>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>Visitor</th><th>Department</th><th>Type</th><th>Status</th><th>Registered</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {visitors.slice(0, 8).map((v) => {
                        const sm = STATUS_META[v.status];
                        return (
                          <tr key={v.id} onClick={() => setSelected(v)}>
                            <td>
                              <div className="visitor-cell">
                                <div className="visitor-avatar" style={{ background: avatarBg(v.visitor_type) }}>{initials(v.full_name)}</div>
                                <div>
                                  <div className="visitor-name">{v.full_name}</div>
                                  <div className="visitor-phone">{v.phone_number}</div>
                                </div>
                              </div>
                            </td>
                            <td>{v.department}</td>
                            <td><span className={`type-badge type-${v.visitor_type}`}>{v.visitor_type}</span></td>
                            <td>
                              <span className="badge" style={{ background: sm.bg, color: sm.color }}>
                                <span className="badge-dot" style={{ background: sm.color }} />{sm.label}
                              </span>
                            </td>
                            <td style={{ color: "var(--muted)", fontSize: 12 }}>{fmt(v.created_at)}</td>
                            <td><button className="action-btn" onClick={(e) => { e.stopPropagation(); setSelected(v); }}>Details</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ── VISITORS PAGE ── */}
            {page === "visitors" && (
              <>
                {/* Filter Bar */}
                <div className="filter-bar">
                  <div className="filter-group">
                    <span className="filter-label">Search</span>
                    <input
                      className="filter-input filter-search"
                      placeholder="Name, phone, ID, department, company\u2026"
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    />
                  </div>
                  <div className="filter-divider" />
                  <div className="filter-group">
                    <span className="filter-label">Status</span>
                    {["all", "pending", "entered", "closed"].map((s) => (
                      <button
                        key={s}
                        className={`filter-pill ${statusFilter === s ? "active" : ""}`}
                        onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                      >
                        {s === "all" ? "All" : STATUS_META[s]?.label}
                      </button>
                    ))}
                  </div>
                  <div className="filter-divider" />
                  <div className="filter-group">
                    <span className="filter-label">Type</span>
                    <select
                      className="filter-select"
                      value={typeFilter}
                      onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                    >
                      <option value="all">All Types</option>
                      <option value="guest">Guest</option>
                      <option value="contractor">Contractor</option>
                      <option value="supplier">Supplier</option>
                    </select>
                  </div>
                  <div className="filter-divider" />
                  <div className="filter-group">
                    <span className="filter-label">From</span>
                    <input type="date" className="filter-input" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }} />
                  </div>
                  <div className="filter-group">
                    <span className="filter-label">To</span>
                    <input type="date" className="filter-input" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }} />
                  </div>
                  <button className="clear-btn" onClick={clearFilters}>Clear filters</button>
                </div>

                {/* Visitor Table */}
                <div className="table-wrap">
                  <div className="table-header">
                    <div className="table-title">Visitor Records</div>
                    <div className="table-count">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</div>
                  </div>
                  {paginated.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">{"\ud83d\udd0d"}</div>
                      <div className="empty-text">No visitors match your filters.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Visitor</th>
                          <th>Purpose</th>
                          <th>Department</th>
                          <th>Type</th>
                          <th>Car</th>
                          <th>Status</th>
                          <th>Registered</th>
                          <th>Guard</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginated.map((v) => {
                          const sm = STATUS_META[v.status];
                          return (
                            <tr key={v.id} onClick={() => setSelected(v)}>
                              <td>
                                <div className="visitor-cell">
                                  <div className="visitor-avatar" style={{ background: avatarBg(v.visitor_type) }}>
                                    {initials(v.full_name)}
                                  </div>
                                  <div>
                                    <div className="visitor-name">{v.full_name}</div>
                                    <div className="visitor-phone">{v.phone_number}</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.purpose_of_visit}</td>
                              <td>{v.department}</td>
                              <td><span className={`type-badge type-${v.visitor_type}`}>{v.visitor_type}</span></td>
                              <td><span className="car-icon">{v.has_car ? "\ud83d\ude97" : "\u2014"}</span></td>
                              <td>
                                <span className="badge" style={{ background: sm.bg, color: sm.color }}>
                                  <span className="badge-dot" style={{ background: sm.color }} />{sm.label}
                                </span>
                              </td>
                              <td style={{ color: "var(--muted)", fontSize: 12 }}>{fmtDate(v.created_at)}</td>
                            <td style={{ fontSize: 12, color: "var(--muted)" }}>  {v.guard ? [v.guard.first_name, v.guard.last_name].filter(Boolean).join(" ") ||
                                v.guard.username : "\u2014"}</td>
                              <td>
                                <button className="action-btn" onClick={(e) => { e.stopPropagation(); setSelected(v); }}>View</button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}

                  {totalPages > 1 && (
                    <div className="pagination">
                      <div className="page-info">Page {currentPage} of {totalPages} · {filtered.length} total</div>
                      <div className="page-btns">
                        <button className="page-btn" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>{"\u2039"}</button>
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const p = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                          return (
                            <button key={p} className={`page-btn ${currentPage === p ? "active" : ""}`} onClick={() => setCurrentPage(p)}>{p}</button>
                          );
                        })}
                        <button className="page-btn" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>{"\u203a"}</button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── VISITOR DETAIL MODAL ── */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{selected.full_name}</div>
                <div className="modal-subtitle">ID: {selected.id_number} · {selected.phone_number}</div>
              </div>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="modal-body">
              {(() => {
                const sm = STATUS_META[selected.status];
                return (
                  <div className="modal-status-bar" style={{ background: sm.bg }}>
                    <div className="modal-status-icon">{sm.icon}</div>
                    <div>
                      <div className="modal-status-text" style={{ color: sm.color }}>{sm.label}</div>
                      <div className="modal-status-time" style={{ color: sm.color }}>
                        {selected.status === "closed"
                          ? `Closed: ${fmt(selected.closed_at)}`
                          : `Registered: ${fmt(selected.created_at)}`}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="detail-grid">
                <div className="detail-item">
                  <div className="detail-key">Full Name</div>
                  <div className="detail-val">{selected.full_name}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">Phone Number</div>
                  <div className="detail-val">{selected.phone_number}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">National ID</div>
                  <div className="detail-val">{selected.id_number}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">Department</div>
                  <div className="detail-val">{selected.department}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">Visitor Type</div>
                  <div className="detail-val">
                    <span className={`type-badge type-${selected.visitor_type}`}>{selected.visitor_type}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">Registered By</div>
                  <div className="detail-val">
                  {selected.guard
         ? [selected.guard.first_name, selected.guard.last_name].filter(Boolean).join(" ") ||
          selected.guard.username
    : "\u2014"}
  {selected.guard?.first_name && (
    <span style={{ color: "var(--muted)", fontSize: 11, marginLeft: 6 }}>
      ({selected.guard.username})
    </span>
  )}
</div>
                </div>
                <div className="detail-item full">
                  <div className="detail-key">Purpose of Visit</div>
                  <div className="detail-val">{selected.purpose_of_visit}</div>
                </div>
                {selected.tools_carried && (
                  <div className="detail-item full">
                    <div className="detail-key">Tools Carried</div>
                    <div className="detail-val">{selected.tools_carried}</div>
                  </div>
                )}
                {selected.guard_note && (
                  <div className="detail-item full">
                    <div className="detail-key">Guard Note</div>
                    <div className="detail-val" style={{ fontStyle: "italic", color: "var(--muted)" }}>"{selected.guard_note}"</div>
                  </div>
                )}
                <div className="detail-item">
                  <div className="detail-key">Check-in Time</div>
                  <div className="detail-val">{fmt(selected.created_at)}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-key">Check-out Time</div>
                  <div className="detail-val">{selected.closed_at ? fmt(selected.closed_at) : "Still inside"}</div>
                </div>
              </div>

              {/* ── SUPPLIER DETAILS SECTION ── */}
              {selected.visitor_type === "supplier" && (
                <>
                  <div className="modal-divider" />
                  <div className="supplier-section-title">Supplier / Delivery Details</div>
                  <div className="detail-grid">
                    <div className="detail-item full">
                      <div className="detail-key">Company Name</div>
                      <div className="detail-val">{selected.company_name || "\u2014"}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-key">Delivery Note Number</div>
                      <div className="detail-val">{selected.delivery_note_number || "\u2014"}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-key">Invoice / Receipt Number</div>
                      <div className="detail-val">{selected.invoice_number || "\u2014"}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-key">LPO Number</div>
                      <div className="detail-val">{selected.lpo_number || "\u2014"}</div>
                    </div>
                    {selected.supplier_notes && (
                      <div className="detail-item full">
                        <div className="detail-key">Supplier Notes</div>
                        <div className="detail-val">{selected.supplier_notes}</div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {selected.has_car && (
                <>
                  <div className="modal-divider" />
                  <div className="plate-img-wrap">
                    <div className="plate-img-label">{"\ud83d\ude97"} Vehicle Plate Image</div>
                    {selected.car_plate_image ? (
                      <div className="plate-img">
                      <img src={ selected.car_plate_image.startsWith("http")  ? selected.car_plate_image
                            : `${MEDIA_BASE}${selected.car_plate_image}` } alt="Plate"/>
                      </div>
                    ) : (
                      <div className="plate-placeholder">{"\ud83d\udcf7"} Plate image not captured</div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
