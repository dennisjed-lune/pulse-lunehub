/* LuneHub + RFP Wave 1. Add-on for the LuneHub demo (lune-demo-48b.pages.dev/lunehub).
   Adds Pulse pages (Cashback & Settlement, Customer Service, Offer Reports) and a Rules tab on campaign details.
   Uses LuneHub's own production classes. Every feature is tagged Built or Proposed with its RFP row (tooltips).
   Loaded after the HUB script and before the Pulse app script. */
(() => {
'use strict';
const H = window.HUB; if (!H) return;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICONS = window.__ICONS__ || {};
const ic = (name, cls = '') => { const d = ICONS[name]; return d ? `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="1em" height="1em" viewBox="0 0 ${d[0]} ${d[1]}" class="iconify base-icon ${cls}">${d[2]}</svg>` : ''; };
const nf = (n) => Number(n).toLocaleString('en-US');
const aed = (n) => (n < 0 ? '−' : '') + 'AED&nbsp;' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const aed0 = (n) => (n < 0 ? '−' : '') + 'AED&nbsp;' + nf(Math.abs(Math.round(n)));

/* ---------- LuneHub production classes (same as the Pulse app) ---------- */
const PAGE_H1 = 'text-h1 font-semibold text-grey-900', PAGE_SUB = 'text-base font-medium text-grey-100';
const TH = 'h-10 text-left align-middle whitespace-nowrap bg-grey-10 px-4 py-2 text-xs font-bold text-grey-400 uppercase 2xl:text-sm';
const TD = 'align-middle whitespace-nowrap px-4 py-3 text-sm text-grey-600';
const CARD = 'border-grey-20 rounded-xl border bg-white', CARD_H = 'text-secondary-300 text-base font-bold';
const BADGE = 'inline-flex w-fit items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap';
const BTN_PRI = 'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold h-10 px-5 bg-primary-500 hover:bg-primary-400 text-white disabled:opacity-50 disabled:cursor-not-allowed';
const BTN_OUT = 'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold h-10 px-5 bg-primary-25 text-secondary-300 hover:opacity-90';
const BTN_DANGER = 'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold h-10 px-5 border border-error-100 bg-error-50 text-error-300 hover:opacity-90';
const TAB = 'inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border whitespace-nowrap data-[state=active]:border-secondary-50 data-[state=active]:bg-secondary-50 h-9 rounded-none border-secondary-50 px-3 py-2 text-sm font-semibold first:rounded-bl-lg first:rounded-tl-lg last:rounded-br-lg last:rounded-tr-lg [&:not(:first-child)]:border-l-0 text-foreground';
const INPUT = 'border-input placeholder:text-muted-foreground flex h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base shadow-2xs outline-hidden md:text-sm bg-white';
const TONE = { ok: 'border-primary-300 bg-primary-50 text-primary-500', info: 'border-primary-100 bg-primary-25 text-primary-400', warn: 'border-warning-200 bg-warning-50 text-warning-300', bad: 'border-error-100 bg-error-50 text-error-300', out: 'border-grey-30 bg-grey-20 text-grey-600' };
const badge = (t, k = 'out', req = '') => `<span class="${BADGE} ${TONE[k]}"${req ? ` data-req="${req}"` : ''}>${esc(t)}</span>`;
const pageHead = (title, sub, right = '') => `<div class="flex flex-wrap items-end justify-between gap-4"><div class="flex flex-col gap-2"><h1 class="${PAGE_H1}">${title}</h1>${sub ? `<p class="${PAGE_SUB}">${sub}</p>` : ''}</div>${right}</div>`;
const kpi = (label, icon, value, sub = '', req = '', part = '') => `<div class="border-grey-20 flex h-full min-h-30 w-full flex-col gap-3 overflow-clip rounded-2xl border bg-[linear-gradient(139deg,rgba(10,99,77,0.08),rgba(10,99,77,0.019)),linear-gradient(#fff,#fff)] p-4"${req ? ` data-req="${req}"` : ''}>
  <div class="flex items-start justify-between gap-2"><p class="text-base font-medium text-grey-700">${label}</p><div class="bg-primary-10 flex shrink-0 items-center justify-center rounded-lg p-2.5">${ic(icon, 'text-primary-500 size-5.5')}</div></div>
  <div class="mt-auto flex flex-col gap-1"><p class="text-4xl font-semibold tracking-[-0.72px] text-grey-900">${value}</p>${sub ? `<p class="text-sm font-medium text-grey-100">${sub}</p>` : ''}${part ? `<div>${tagX(req, part)}</div>` : ''}</div></div>`;
const KPIS = (items) => `<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6">${items.join('')}</div>`;
const note = (text) => `<p class="text-primary-500 bg-primary-50 border-l-primary-40 flex max-w-max items-center gap-1 rounded-[0.25rem] border-l-[3px] px-2 py-1 text-xs font-bold">${ic('ph:info-fill', 'size-4 shrink-0')}<span>${text}</span></p>`;
const tabs = (cur, list, key) => `<div class="inline-flex h-9 w-fit max-w-full items-center overflow-x-auto rounded-lg bg-white" role="tablist">${list.map(([k, l]) => `<button type="button" role="tab" data-x="${key}" data-v="${k}" data-state="${cur === k ? 'active' : 'inactive'}" class="${TAB} px-4">${l}</button>`).join('')}</div>`;
const table = (head, rows, right = []) => `<div class="w-full overflow-x-auto"><table class="w-full caption-bottom text-sm"><thead><tr>${head.map((h, i) => `<th class="${TH}${right.includes(i) ? ' text-right' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-b border-grey-20 transition-colors hover:bg-primary-10"${r.attr ? ' ' + r.attr : ''}>${r.cells.map((c, i) => `<td class="${TD}${right.includes(i) ? ' text-right' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const card = (title, sub, tags, body, pad = true) => `<div class="${CARD} flex flex-col gap-4 ${pad ? 'pb-5' : ''}"><div class="flex flex-wrap items-start justify-between gap-3 px-6 pt-5"><div class="flex flex-col gap-1"><h3 class="${CARD_H}">${title}</h3>${sub ? `<p class="text-sm font-medium text-grey-100">${sub}</p>` : ''}</div><div class="flex flex-wrap items-center gap-2">${tags}</div></div><div class="flex flex-col gap-4 ${pad ? 'px-6' : ''}">${body}</div></div>`;
const field = (id, label, input, hint = '', err = '') => `<div class="flex min-w-0 flex-col gap-1.5"><label for="${id}" class="text-sm font-semibold text-grey-600">${label}</label>${input}${hint ? `<p class="text-xs font-medium text-grey-100">${hint}</p>` : ''}${err ? `<p class="text-xs font-semibold text-error-300" role="alert">${esc(err)}</p>` : ''}</div>`;
const select = (id, opts, cur) => `<select id="${id}" data-x="set" data-k="${id}" class="${INPUT} cursor-pointer">${opts.map((o) => `<option value="${esc(o[0])}"${String(cur) === String(o[0]) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
const later = (o) => !!o.p;
const choice = (name, opts, cur) => `<div class="grid grid-cols-1 gap-3 lg:grid-cols-2" role="radiogroup">${opts.filter((o) => !later(o) || P()).map((o) => { const on = cur === o.v; return `<button type="button" role="radio" aria-checked="${on}" data-x="choose" data-k="${name}" data-v="${o.v}" class="flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-left ${on ? 'border-primary-300 bg-primary-10' : 'border-grey-20 bg-white hover:bg-grey-10'}"><span class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ${on ? 'border-primary-500' : 'border-grey-40'}">${on ? '<span class="size-2 rounded-full bg-primary-500"></span>' : ''}</span><span class="flex min-w-0 flex-col gap-1"><span class="flex flex-wrap items-center gap-2 text-sm font-semibold text-grey-600">${o.l} ${o.p ? tagP(o.rows) : tagB(o.rows)}</span>${o.d ? `<span class="text-xs font-medium text-grey-100">${o.d}</span>` : ''}</span></button>`; }).join('')}</div>`;
/* Read-only list of options: Lune operations sets the rule, the bank sees which one applies. */
const roChoice = (opts, cur) => `<div class="grid grid-cols-1 gap-3 lg:grid-cols-2" role="list">${opts.filter((o) => !later(o) || P()).map((o) => { const on = cur === o.v; return `<div role="listitem" aria-current="${on}" class="flex items-start gap-3 rounded-lg border px-4 py-3 text-left ${on ? 'border-primary-300 bg-primary-10' : 'border-grey-20 bg-white'}"><span class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ${on ? 'border-primary-500' : 'border-grey-40'}">${on ? '<span class="size-2 rounded-full bg-primary-500"></span>' : ''}</span><span class="flex min-w-0 flex-col gap-1"><span class="flex flex-wrap items-center gap-2 text-sm font-semibold text-grey-600">${o.l} ${o.p ? tagP(o.rows) : tagB(o.rows)}</span>${o.d ? `<span class="text-xs font-medium text-grey-100">${o.d}</span>` : ''}</span></div>`; }).join('')}</div>`;
const check = (key, on, label, sub = '') => `<button type="button" role="checkbox" aria-checked="${on}" data-x="toggle" data-k="${key}" class="flex cursor-pointer items-start gap-3 rounded-lg px-1 py-1 text-left"><span class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border ${on ? 'border-primary-500 bg-primary-500 text-white' : 'border-grey-40 bg-white'}">${on ? ic('ph:check-bold', 'size-3') : ''}</span><span class="flex flex-col gap-0.5"><span class="text-sm font-semibold text-grey-600">${label}</span>${sub ? `<span class="text-xs font-medium text-grey-100">${sub}</span>` : ''}</span></button>`;
const propBox = (title, rows, body) => P() ? `<div class="flex flex-col gap-4 rounded-xl border border-grey-20 bg-white px-4 py-4"><div class="flex flex-wrap items-center gap-2"><p class="text-sm font-bold text-grey-900">${title}</p>${tagP(rows)}</div>${body}</div>` : '';
/* Tabs with a third element 1 exist only in plan mode. If the current tab is not shown, go to the first one. */
const pickTab = (s, T) => { const A = T.filter((t) => !t[2] || P()); if (!A.some((t) => t[0] === s.tab)) s.tab = A[0][0]; return A; };
const bar = (pct, color = 'var(--color-primary-500)') => `<div class="h-3 w-full overflow-hidden rounded-sm bg-grey-20"><div class="h-full rounded-sm" style="width:${Math.max(0, Math.min(100, pct)).toFixed(1)}%;background:${color}"></div></div>`;

/* ---------- Built / Proposed ---------- */
/* The switch is gone (Dennis, 13 Nov 2026): the full view is what Lune has ready now. P() is always true. */
const MODE = 'proposed';
const P = () => MODE === 'proposed';
/* Tag text comes from OUR answers in the RFP sheet (window.RFP_REQS), never typed by hand.
   part = 'today' (what the answer says exists now) or 'plan' (what the answer puts in the proposed delivery plan). */
const stat = (c) => (!c ? 'none' : /^Fully/.test(c) ? 'full' : /^Partial/.test(c) ? 'partial' : /^Not/.test(c) ? 'not' : 'none');
const tagText = (rows, part) => {
  const R = window.RFP_REQS || {}, ids = String(rows || '').split(/\s+/).filter(Boolean);
  if (!ids.length) return ['Available today', 'info'];
  const st = new Set(ids.map((i) => stat((R[i] || {}).c)));
  if (st.has('none')) return ['No answer yet', 'out'];
  if (st.size === 1 && st.has('not')) return ['Not Compliant', 'bad'];
  if (part === 'plan') {
    if (st.size === 1 && st.has('full')) return ['Fully Compliant', 'ok'];
    if (st.has('full')) return ['Answers conflict', 'bad'];
    return st.has('partial') ? ['Partially Compliant · available today', 'info'] : ['Available today', 'info'];
  }
  if (st.has('not')) return ['Answers conflict', 'bad'];
  return st.has('partial') ? ['Partially Compliant · available today', 'info'] : ['Fully Compliant', 'ok'];
};
const tagX = (rows, part) => { const [t, k] = tagText(rows, part); return `<span class="${BADGE} ${TONE[k]}"${rows ? ` data-req="${rows}"` : ''}>${t}</span>`; };
const tagB = (rows) => tagX(rows, 'today');
const tagP = (rows) => tagX(rows, 'plan');
const legend = () => `<div data-legend class="flex flex-wrap items-center gap-2 text-xs font-medium text-grey-100">Labels come from our RFP answers. Hover a label for the requirement and our answer. ${P() ? '' : '<span class="font-semibold text-grey-600">Showing only what our answers say is available today.</span>'}</div>`;

/* ---------- State ---------- */
const S = {
  settle: { tab: 'runs', filter: 'all', entry: null, schedule: 'daily', path: 'api', rebateFile: true, vff: false, amount: 'settled', currency: 'offer', dcc: 'exclude', merchantConfirm: false,
    failed: [{ id: 'CB-77120931', cust: 'CUS-88D2B7', amount: 32.4, camp: "McDonald's · Family Weekend Meals", error: 'Card closed', tries: 1, status: 'Retry scheduled' }, { id: 'CB-77120944', cust: 'CUS-2B71F0', amount: 18.0, camp: 'Subway · Fresh Lunch Cashback', error: 'Account blocked', tries: 3, status: 'Needs decision' }, { id: 'CB-77119820', cust: 'CUS-5C0D33', amount: 9.6, camp: 'Carrefour · Weekly Shop', error: 'Timeout at core banking', tries: 2, status: 'Credited on retry' }] },
  svc: { tab: 'customer', qtype: 'tx', q: 'NB-TX-8822-1200', found: true, cust: 'CUS-7F3A21', tx: 'NB-TX-8822-1200', pick: false, gw: { amt: '', reason: '', err: '' }, gwList: [], role: 'bank',
    alerts: { file: true, run: true, reject: true, settle: false, budget: true } },
  rep: { tab: 'perf', period: 12, sel: 'all' },
  rules: {}
};
const DB = () => (window.__PULSE_DB ? window.__PULSE_DB() : { campaigns: [], cards: [] });
const camps = () => DB().campaigns || [];

/* ---------- Page: Cashback & Settlement (Build 04) ---------- */
const RUNS = [['Today', '02:41', 8420.6, 312.4, 7104.2, 'Done', 'Delivered 02:55', 'Received 09:10 · 1,204 credited, 2 failed'], ['Yesterday', '02:38', 8102.1, 290.0, 6980.4, 'Done', 'Delivered 02:51', 'Received 09:02 · 1,188 credited, 1 failed'], ['2 days ago', '06:22', 7955.3, 418.7, 6612.9, 'Late', 'Delivered 06:35', 'Received 10:15 · all credited'], ['3 days ago', '02:35', 7812.0, 260.2, 6540.0, 'Re-run', 'Delivered 02:49', 'Received 09:00 · all credited']];
const ENTRIES = [
  { id: 'CB-77121004', type: 'Cashback', tx: 'NB-TX-8812-4471', cust: 'CUS-7F3A21', camp: 'Subway · Fresh Lunch Cashback', amount: 3.75, txAmt: 25, release: 'in 23 days', status: 'In hold' },
  { id: 'CB-77120876', type: 'Cashback', tx: 'NB-TX-8790-1123', cust: 'CUS-7F3A21', camp: 'Starbucks · Morning Coffee', amount: 18.4, txAmt: 122.67, release: '3 days ago', status: 'Paid' },
  { id: 'CB-77121180', type: 'Points redemption', tx: 'RD-22104', cust: 'CUS-7F3A21', camp: '1,500 points. Lots: 600 from 12 Jan, 900 from 3 Feb', amount: 15, txAmt: 15, release: 'today', status: 'Payable', pts: 1500 },
  { id: 'CB-77120877', type: 'Reversal', tx: 'NB-TX-8790-1123R', cust: 'CUS-7F3A21', camp: 'Starbucks · Morning Coffee', amount: -18.0, txAmt: -120, release: '–', status: 'Reversed in hold' },
  { id: 'CB-77120931', type: 'Cashback', tx: 'NB-TX-8801-0042', cust: 'CUS-88D2B7', camp: "McDonald's · Family Weekend Meals", amount: 32.4, txAmt: 324, release: 'yesterday', status: 'Payable' },
  { id: 'CB-77121110', type: 'Cashback', tx: 'NB-TX-8820-9031', cust: 'CUS-1C9E04', camp: 'Carrefour · Weekly Shop', amount: 47.0, txAmt: 940, release: 'yesterday', status: 'Payable' },
  { id: 'CB-77121150', type: 'Disqualification', tx: 'NB-TX-8822-1200', cust: 'CUS-40AA19', camp: 'Subway · Fresh Lunch Cashback', amount: 0, txAmt: 18, release: '–', status: 'Not paid', reason: 'below_min_spend' }];
const ESTAT = { 'In hold': 'out', Payable: 'info', Paid: 'ok', 'Credit failed': 'bad', 'Reversed in hold': 'warn', 'Not paid': 'out' };

/* Reward reference (CL-10.22): one reference links the attribution, the merchant transaction, the reward and the redemption.
   Format RWD-2026-NNNNNN. Pulse Admin builds the reference the same way, so one reward keeps one reference in both products. */
const RWD = (n) => 'RWD-2026-' + String(n).padStart(6, '0');
const rwdTx = (tx) => RWD(String(tx).replace(/[^0-9]/g, '').slice(-6));
/* The transaction cell carries the reward reference under the transaction ID, so the table keeps its width.
   A rejected purchase earns nothing, so it has no reward and no reference. */
const txCell = (tx, decision) => `<span data-req="CL-9.3 CL-10.22">${esc(tx)}<br><span class="text-xs text-grey-100">${decision === 'Rejected' ? 'No reward reference' : esc(rwdTx(tx))}</span></span>`;

/* Settlement totals for each campaign (LAF-171, LAF-183, CL-10.15) and the transaction list on each campaign (CL-9.3, LAF-168, LAF-169, CL-10.22). Sample figures. */
const seedOf = (id) => [...String(id)].reduce((a, ch) => a + ch.charCodeAt(0), 0);
/* Nova Bank runs one programme: every offer is in Nova Rewards (014). */
const progOf = () => 'Nova Rewards';
const campSettle = () => camps().filter((c) => ['live', 'completed'].includes(c.status)).map((c) => { const t = campTxData(c); return { id: c.id, title: `${c.brand} · ${c.name}`, n: t.q, earned: t.acc, rev: t.rev, hold: t.hold, pay: t.pay }; });   // from the campaign transactions
/* Reason codes (CL-2.27): one glossary for every table. Label for people, code for files and the API. */
const REASONS = {
  not_activated: ['Offer not activated', 'The customer did not activate the offer before the purchase.', 'Rejected'],
  below_min_spend: ['Below minimum spend', 'The purchase amount is below the minimum spend of the offer.', 'Rejected'],
  merchant_mismatch: ['Merchant not in campaign', 'The merchant ID on the purchase does not match a campaign merchant.', 'Rejected'],
  terminal_mismatch: ['Terminal not in campaign', 'The store terminal is not one of the campaign terminals.', 'Rejected'],
  card_bin_not_selected: ['Card product not selected', 'The card BIN is not one the bank selected for this campaign.', 'Rejected'],
  outside_dates: ['Outside campaign dates', 'The purchase date is before the start or after the end of the campaign.', 'Rejected'],
  cap_customer: ['Customer cap reached', 'The customer already earned the most cashback this campaign allows.', 'Rejected'],
  budget_used: ['Campaign budget used', 'The campaign budget is used up, so the campaign closed.', 'Rejected'],
  refund_in_hold: ['Refunded in hold period', 'The purchase was refunded before the hold period ended, so the cashback was reversed.', 'Reversed'] };
/* Code and reason text on one line, for example "cap_customer · Customer cap reached" (deck review, 13 Nov 2026). */
const reasonText = (code) => code && REASONS[code] ? `<span class="font-mono text-xs text-grey-400">${code}</span> · <span class="font-medium text-grey-900">${REASONS[code][0]}</span>` : esc(code);
const reasonCell = (code) => code && REASONS[code] ? `<span class="text-sm" title="${esc(REASONS[code][1])}">${reasonText(code)}</span>` : '<span class="text-grey-100">–</span>';
const reasonGlossary = () => card('Reason Codes', '', tagB('CL-2.27') + `<button type="button" class="${BTN_OUT} h-8 px-3" data-x="rcg">Close</button>`,
  table(['Code', 'Reason', 'What it means', 'Decision'], Object.entries(REASONS).map(([k, v]) => ({ attr: 'data-req="CL-2.27"', cells: [`<span class="font-mono text-xs">${k}</span>`, `<span class="font-semibold text-grey-900">${v[0]}</span>`, `<span class="whitespace-normal">${v[1]}</span>`, badge(v[2], v[2] === 'Rejected' ? 'bad' : 'warn')] }))), false);
/* ---------- Campaign transactions (Dennis, 11 Dec 2026): the real Nova Bank purchases at the campaign brand, from the shared
   data (HUBDATA, the same rows as the Transactions page and Supabase). Pulse's rules decide each purchase:
   card product selected, customer activated, minimum spend, cap per transaction, cap per customer, budget.
   Campaign Analytics, Cashback & Settlement and the campaign page all add up these same rows.
   Pulse decides purchases in the nightly run, so the rows end yesterday (the page says "Data to yesterday"). ---------- */
const HB = () => window.HUBDATA;
const hmix = (a, b) => { let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const BIDX = {};
const bIdx = (name) => { const H = HB(); if (!H) return -1; if (!(name in BIDX)) { const b = H.ALL.find((x) => x.name === name); BIDX[name] = b ? b.i : -1; } return BIDX[name]; };
const txDayOf = (v) => { const H = HB(), d = new Date(v); d.setHours(0, 0, 0, 0); return H.NDAYS - 1 - Math.round((H.T0 - d) / 864e5); };
const minSpendOf = (c) => +(((c.desc || '').match(/Minimum spend AED\s*([\d,]+)/) || [])[1] || '0').replace(/,/g, '');
const capTxOf = (c) => Math.max(5, Math.round((c.cap || 0) * 0.4 / 5) * 5);   // the same cap per transaction the campaign page shows
/* Each customer pays with one card product. The split follows the cardholders on Card Management. */
const cardOfCust = (cu) => { const K = DB().cards || []; const tot = K.reduce((a, k) => a + (k.holders || 1), 0); let x = hmix(cu, 99) * tot; for (const k of K) { x -= (k.holders || 1); if (x < 0) return k.id; } return K.length ? K[K.length - 1].id : 0; };
const TXC = {};
const campTxData = (c) => {
  const H = HB(), bi = c ? bIdx(c.brand) : -1;
  const empty = { rows: [], q: 0, qn: 0, spend: 0, acc: 0, rev: 0, hold: 0, pay: 0, cust: 0 };
  if (!H || bi < 0 || !['live', 'completed'].includes(c.status)) return empty;
  const buys = demoBuys(c);   // the wallet's demo purchases on this campaign (TECH-10898)
  const key = [c.start, c.end, c.status, (c.selected || []).join('.'), c.activations, c.audience, c.cashback, c.cap, c.budget, c.refund, c.desc, buys.map((e) => e.reference).join('.')].join('|');
  if (TXC[c.id] && TXC[c.id].key === key) return TXC[c.id].all;
  const st0 = new Date(c.start), s0 = Math.max(0, txDayOf(c.start)), e0 = Math.min(H.NDAYS - 2, txDayOf(c.end)), startMin = txDayOf(c.start) === s0 ? st0.getHours() * 60 + st0.getMinutes() : 0;
  const min = minSpendOf(c), capTx = capTxOf(c), capCu = c.cap || Infinity, budget = c.budget || Infinity, pct = (c.cashback || 0) / 100;
  /* Activated customers: the campaign's activation rate, higher among the customers who shop at the brand. No activations, no cashback. */
  const p = Math.min(0.92, 3 * (c.activations || 0) / Math.max(1, c.audience || 1));
  const sel = new Set(c.selected || []), perCu = new Map(), rows = [];
  let spent = 0;
  for (let d = s0; d <= e0; d++) for (let i = H.dayStart[d]; i < H.dayStart[d + 1]; i++) {
    if (H.tBrand[i] !== bi || (d === s0 && H.tMin[i] < startMin)) continue;
    const cu = H.tCust[i], amt = Math.round(H.tAmt[i] * 100) / 100;
    let dec = 'Rejected', why = '', cb = 0;
    if (sel.size && !sel.has(cardOfCust(cu))) why = 'card_bin_not_selected';
    else if (hmix(cu, c.id) >= p) why = 'not_activated';
    else if (amt < min) why = 'below_min_spend';
    else {
      const got = perCu.get(cu) || 0;
      if (got >= capCu - 0.005) why = 'cap_customer';
      else if (spent >= budget - 0.005) why = 'budget_used';
      else {
        cb = Math.round(Math.min(amt * pct, capTx, capCu - got, budget - spent) * 100) / 100;
        if (hmix(i, 7) < 0.025) { dec = 'Reversed'; why = 'refund_in_hold'; }   // refunded in the hold period: the cap and budget come back
        else { dec = 'Qualified'; perCu.set(cu, got + cb); spent += cb; }
      }
    }
    rows.push({ i, d, cu, amt, dec, why, cb });
  }
  buys.slice().reverse().forEach((e, k) => {   // oldest first. Posted at once, so no hold: the reward is what the wallet credited (100 points = AED 1)
    const cb = Math.round(+e.points || 0) / 100;
    rows.push({ i: 2e9 + k, d: Math.max(s0, Math.min(H.NDAYS - 1, txDayOf(e.created_at))), cu: -1, amt: +e.spend_aed, dec: 'Qualified', why: '', cb, demo: e });
    spent += cb;
  });
  rows.reverse();   // newest first
  const all = { rows, ...txTotals(c, rows, 0) };
  TXC[c.id] = { key, all };
  return all;
};
/* Totals of the rows on or after day `from` (0 = all). Reversed purchases qualified first, so they count as accrued and reversed. */
const txTotals = (c, rows, from) => {
  const H = HB(), hold = c.refund || 30, t = { q: 0, qn: 0, spend: 0, acc: 0, rev: 0, hold: 0, pay: 0, cust: 0, demo: 0 }, cs = new Set();
  rows.forEach((r) => { if (r.d < from || r.dec === 'Rejected') return; t.q++; t.spend += r.amt; t.acc += r.cb; if (r.demo) t.demo++;
    if (r.dec === 'Reversed') t.rev += r.cb; else { t.qn++; cs.add(r.demo ? r.demo.customer_ref : r.cu); if (!r.demo && H.NDAYS - 1 - r.d < hold) t.hold += r.cb; } });
  t.pay = t.acc - t.rev - t.hold; t.cust = cs.size;
  return t;
};
const txFrom = (months) => { const H = HB(); return H ? Math.max(0, H.NDAYS - 1 - Math.round(months * 30.44)) : 0; };
const demoBuys = (c) => ((window.__LH_DEMO_BUYS || {})[c && c.sid] || []);
const txWhen = (r) => { if (r.demo) { const t = new Date(r.demo.created_at), hm = t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), age = HB().NDAYS - 1 - r.d; return age === 0 ? `Today ${hm}` : age === 1 ? `Yesterday ${hm}` : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  const H = HB(), age = H.NDAYS - 1 - r.d, hm = `${String(Math.floor(H.tMin[r.i] / 60)).padStart(2, '0')}:${String(H.tMin[r.i] % 60).padStart(2, '0')}`; return age === 0 ? `Today ${hm}` : age === 1 ? `Yesterday ${hm}` : age < 30 ? `${age} days ago` : H.dayDate(r.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const txRow = (c, r, withCamp) => {
  const H = HB(), hold = c.refund || 30, age = H.NDAYS - 1 - r.d, inHold = !r.demo && r.dec === 'Qualified' && age < hold;
  const status = r.dec !== 'Qualified' ? '–' : inHold ? 'In hold' : age === hold ? 'Payable' : 'Paid';
  return { cells: (withCamp ? [`<span class="font-semibold text-grey-900">${esc(c.brand)}</span> · ${esc(c.name)}`] : []).concat([
    r.demo ? esc(r.demo.customer_ref) : H.CUST_ID(r.cu), txCell(r.demo ? String(r.demo.reference).split('-').slice(0, 3).join('-') : String(H.BASE_ID + r.i), r.dec), txWhen(r), aed(r.amt),
    badge(r.dec, r.dec === 'Rejected' ? 'bad' : r.dec === 'Reversed' ? 'warn' : 'ok'), reasonCell(r.why),
    aed(r.dec === 'Reversed' ? -r.cb : r.cb), inHold ? `in ${hold - age} days` : '–', status]) };
};
/* One table for one or more campaigns: newest first, 25 rows a page. */
const TX_PAGE = 25;
const txTable = (list, from, pageKey, withCamp) => {
  const all = [];
  list.forEach((c) => campTxData(c).rows.forEach((r) => { if (r.d >= from) all.push([c, r]); }));
  all.sort((a, b) => b[1].i - a[1].i);
  const pages = Math.max(1, Math.ceil(all.length / TX_PAGE)), pg = Math.min((S.txpg || {})[pageKey] || 1, pages);
  const rows = all.slice((pg - 1) * TX_PAGE, pg * TX_PAGE).map(([c, r]) => txRow(c, r, withCamp));
  const btn = (to, l, dis) => `<button type="button" data-x="txpg" data-v="${pageKey}:${to}" class="${BTN_OUT} h-9 px-3"${dis ? ' disabled' : ''}>${l}</button>`;
  const foot = `<div class="flex flex-wrap items-center justify-between gap-3 px-6 pb-4"><span class="text-sm font-medium text-grey-400">${all.length ? `${nf((pg - 1) * TX_PAGE + 1)}–${nf(Math.min(pg * TX_PAGE, all.length))} of ${nf(all.length)} purchases` : 'No purchases yet'}</span>${pages > 1 ? `<div class="flex items-center gap-2">${btn(pg - 1, 'Previous', pg <= 1)}<span class="text-sm font-medium text-grey-600">Page ${pg} of ${nf(pages)}</span>${btn(pg + 1, 'Next', pg >= pages)}</div>` : ''}</div>`;
  return table((withCamp ? ['Campaign'] : []).concat(['Customer', 'Transaction and reward reference', 'When', 'Amount', 'Decision', 'Reason', 'Cashback', 'Hold ends', 'Status']), rows, withCamp ? [4, 7] : [3, 6]) + foot;
};
const campTx = (c) => (!c || !['live', 'completed'].includes(c.status)) ? '' : (S.rcg ? reasonGlossary() : '') + card('Transactions', '', `<button type="button" class="${BTN_OUT}" data-x="rcg">Reason codes</button><button type="button" class="${BTN_OUT}" data-x="export" data-v="CSV" data-req="LAF-175">${ic('ph:download-simple', 'size-4')} Export CSV</button>` + tagB('CL-9.3 LAF-168 LAF-169'), txTable([c], 0, 'c' + c.id, false), false);
function settle() {
  const s = S.settle;
  const T = pickTab(s, [['runs', 'Nightly Runs']]);
  let b = '';
  if (s.tab === 'runs') {
    b += KPIS([kpi('Payable Now', 'ph:wallet', aed0(41208), 'Past the hold period', 'CL-7.1 CL-10.15'), kpi('In Hold', 'ph:hourglass', aed0(96512), 'Refunds can still reverse it', 'CL-7.7 CL-7.9'), kpi('Reversed This Month', 'ph:arrow-counter-clockwise', aed0(6140), 'Refunds in the hold period', 'CL-7.10'), kpi('Cashback Entries', 'ph:coins-fill', '4,812', 'This month', 'CL-7.16')]);
    b += card('Nightly Runs', '', tagB('CL-7.7 CL-7.12 CL-7.13'),
      table(['Run', 'Finished', 'Calculated', 'Reversed', 'Released to payable', 'Status', 'Cashback file'], RUNS.map((r) => ({ cells: [r[0], r[1], aed(r[2]), aed(-r[3]), aed(r[4]), badge(r[5] === 'Late' ? 'Late, after 06:00' : r[5], r[5] === 'Done' ? 'ok' : r[5] === 'Late' ? 'warn' : 'info'), r[6]] })), [2, 3, 4]), false);
  } else if (s.tab === 'entries') {
    const rows = campSettle();
    const tot = rows.reduce((a, r) => a.map((v, i) => v + [r.n, r.earned, r.rev, r.hold, r.pay][i]), [0, 0, 0, 0, 0]);
    b += `<div class="flex flex-wrap items-center justify-end gap-3"><button type="button" class="${BTN_OUT}" data-x="toast" data-v="The bank portal API and the scheduled cashback file give the same figures.">${ic('ph:arrow-square-out', 'size-4')} API</button></div>`;
    b += card('Payable Cashback by Campaign', '', tagB('LAF-171 LAF-183 CL-10.15 CL-7.14'),
      table(['Campaign', 'Entries', 'Accrued', 'Reversed', 'In hold', 'Payable', ''], rows.map((r) => ({ attr: `data-href="#/pulse/offers/dispatch/${r.id}" style="cursor:pointer"`, cells: [`<span class="font-semibold text-grey-900">${esc(r.title)}</span>`, nf(r.n), aed(r.earned), aed(-r.rev), aed(r.hold), `<span class="font-semibold text-grey-900">${aed(r.pay)}</span>`, `<a href="#/pulse/offers/dispatch/${r.id}" class="text-sm font-semibold text-primary-500">Transactions</a>`] })).concat([{ cells: ['<span class="font-semibold text-grey-900">All campaigns</span>', nf(tot[0]), aed(tot[1]), aed(-tot[2]), aed(tot[3]), `<span class="font-semibold text-grey-900">${aed(tot[4])}</span>`, ''] }]), [1, 2, 3, 4, 5]), false);
  } else if (s.tab === 'recon') {
    {
      const L = [['Qualifying transactions', '4,812', null, 'CL-2.27'], ['Cashback calculated', 103410.2, 1, 'CL-7.1'], ['Reversed (refunds in hold)', -6140.3, 1, 'CL-7.9'], ['Still in hold', -27740.6, 1, 'CL-7.7'], ['Released to payable', 69529.3, 0, 'CL-7.1'], ['Sent in rebate files', 69529.3, 1, 'CL-7.5'], ['Credited by your bank', 69462.9, 1, 'CL-7.11'], ['Failed credits', -66.4, 1, 'CL-7.11'], ['Difference', 0, 0, 'CL-7.14']];
      b += KPIS(P() ? [kpi('Calculated', 'ph:coins-fill', aed0(103410), 'Last month', 'CL-7.14'), kpi('Credited', 'ph:money-wavy-fill', aed0(69463), '99.9% of payable', 'CL-7.11'), kpi('Difference', 'ph:seal-check-fill', 'AED 0', 'Control totals match', 'CL-7.14')]
        : [kpi('Accrued', 'ph:coins-fill', aed0(103410), 'Last month', 'CL-7.14'), kpi('Reversed', 'ph:arrow-counter-clockwise', aed0(6140), 'Refunds in the hold period', 'CL-7.10'), kpi('Payable', 'ph:wallet', aed0(69529), 'Past the hold period', 'CL-7.1')]);
      b += card('Campaign Totals', '', tagB('LAF-59'), table(['Campaign', 'Accrued', 'Reversed', 'Pending', 'Payable'], camps().filter((c) => ['live', 'completed'].includes(c.status)).slice(0, 5).map((c, i) => ({ cells: [esc(c.brand + ' · ' + c.name), aed0(9000 - i * 1100), aed0(-(310 - i * 30)), aed0(2600 - i * 300), aed0(6100 - i * 770)] })), [1, 2, 3, 4]), false);
      if (P()) b += card('Control Totals', '', tagP('CL-7.14 CL-10.16'), `<div class="flex flex-col">${L.map((l, i) => `<div class="grid items-center gap-4 border-b border-grey-20 py-2.5 ${i === L.length - 1 ? 'border-t-2 border-t-grey-900' : ''}" style="grid-template-columns:minmax(10rem,16rem) minmax(0,1fr) 9rem" data-req="${l[3]}"><span class="text-sm font-semibold text-grey-600">${l[0]}</span><span>${typeof l[1] === 'number' && l[1] !== 0 ? bar(Math.abs(l[1]) / 103410.2 * 100, l[0] === 'Failed credits' ? 'var(--color-error-300)' : l[1] < 0 ? 'var(--color-grey-50)' : 'var(--color-primary-500)') : ''}</span><span class="text-right text-sm font-semibold text-grey-900">${typeof l[1] === 'number' ? aed(l[1]) : l[1]}${i === L.length - 1 ? ' ' + badge('Matched', 'ok') : ''}</span></div>`).join('')}</div>`);
    }
  } else if (s.tab === 'failed') {
    {
      b += card('Failed Credits', '', tagP('CL-7.11'), table(['Entry', 'Customer', 'Campaign', 'Cashback', 'Error', 'Tries', 'Status', ''], s.failed.map((f, i) => ({ cells: [`<span class="font-semibold text-grey-900">${f.id}</span>`, f.cust, esc(f.camp), aed(f.amount), esc(f.error), f.tries, badge(f.status, f.status === 'Credited on retry' ? 'ok' : f.status === 'Needs decision' ? 'bad' : f.status.startsWith('Closed') ? 'out' : 'warn'), f.status === 'Needs decision' ? `<div class="flex gap-2"><button type="button" class="${BTN_OUT} h-9 px-3" data-x="fail" data-v="${i}" data-a="retry">Retry</button><button type="button" class="${BTN_DANGER} h-9 px-3" data-x="fail" data-v="${i}" data-a="close">Close as not paid</button></div>` : ''] })), [3, 5]), false);
    }
  } else {
    b += card('Settlement', '', tagB('CL-7.1 CL-7.7') + (P() ? tagP('CL-7.4 CL-7.8') : ''),
      `<p class="text-sm font-semibold text-grey-600">Release schedule</p>${choice('settle.schedule', [{ v: 'daily', l: 'Every night', rows: 'CL-7.7', d: 'After the hold period of each offer' }, { v: 'weekly', l: 'Weekly, Sunday', p: 1, rows: 'CL-7.8' }, { v: 'monthly', l: 'Monthly, day 1', p: 1, rows: 'CL-7.8' }], s.schedule)}
       <p class="text-sm font-semibold text-grey-600">How cashback reaches the customer</p>${choice('settle.path', [{ v: 'api', l: 'You read payable cashback and credit the card', rows: 'CL-7.1 CL-7.4', d: 'API or bank portal' }, { v: 'file', l: 'Scheduled rebate file', p: 1, rows: 'CL-7.5' }, { v: 'clearing', l: 'Through clearing rails', p: 1, rows: 'CL-7.4' }, { v: 'direct', l: 'Direct credit', p: 1, rows: 'CL-7.4' }], s.path)}
       ${propBox('Settlement Files', 'CL-7.5 CL-7.6', check('settle.rebateFile', s.rebateFile, 'Rebate file, transaction level', 'Transaction ID, amount, cashback, reversals, release date and payable status, as a scheduled file.') + check('settle.vff', s.vff, 'Mastercard Vendor Fulfilment File (VFF)', 'The same data in the Mastercard layout.'))}`);
    b += card('Amounts and Currency', '', tagB('CL-7.2 CL-7.3') + (P() ? tagP('CL-2.36 CL-7.3') : ''),
      `<p class="text-sm font-semibold text-grey-600">Amount used</p>${choice('settle.amount', [{ v: 'settled', l: 'Settled amount', rows: 'CL-7.2 CL-2.35', d: 'The final settled amount your bank sends' }], s.amount)}
       <p class="text-sm font-semibold text-grey-600">Currency</p>${choice('settle.currency', [{ v: 'offer', l: 'Offer currency only', rows: 'CL-7.3 LAF-20 CL-2.33', d: 'Other currencies are recorded with a reason and do not earn' }, { v: 'convert', l: 'Convert other currencies', p: 1, rows: 'CL-7.3', d: 'With a defined FX source and date' }], s.currency)}
       ${P() ? `<p class="text-sm font-semibold text-grey-600">Dynamic Currency Conversion</p>${choice('settle.dcc', [{ v: 'exclude', l: 'DCC purchases do not earn', p: 1, rows: 'CL-2.36' }, { v: 'billing', l: 'Use the billing amount', p: 1, rows: 'CL-2.36' }], s.dcc)}` : ''}`);
    if (P()) b += card('Merchant Confirmation', '', tagP('CL-7.17'), check('settle.merchantConfirm', s.merchantConfirm, 'Ask the merchant to confirm each cashback', 'Optional for each campaign, with reason codes, an approval SLA and auto-approval.'));
    b += `<div><button type="button" class="${BTN_PRI}" data-x="toast" data-v="Settings saved. Changes apply from the next run.">Save settings</button></div>`;
  }
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Cashback &amp; Settlement', P() ? 'Each nightly run, from settled purchase to payable cashback.' : 'Cashback Pulse calculated for your customers and when it becomes payable.', legend())}${tabs(s.tab, T, 'stab')}${b}</div>`;
}
function entryTrail(e) {
  if (!e) return '';
  const T = e.type === 'Points redemption' ? [['', 'Customer redeemed points', `${nf(e.pts)} points to AED ${e.amount.toFixed(2)} cashback · ${e.tx}`, 'LAF-112'], ['', 'Point lots used, earliest expiry first', e.camp, 'LAF-116']] : [['', 'Purchase settled', `${aed(e.txAmt)} · ${e.tx}`, 'CL-7.2'], [e.type === 'Disqualification' ? 'b' : '', e.type === 'Disqualification' ? 'Did not qualify' : 'Cashback calculated', e.type === 'Disqualification' ? e.reason + ' · ' + (REASONS[e.reason] || [''])[0] : aed(e.amount) + ' in the nightly run', 'CL-2.27 CL-7.7']];
  if (e.type === 'Reversal') T.push(['w', 'Refund received in hold period', 'Reversal linked to the original entry', 'CL-7.10']);
  if (e.status === 'In hold') T.push(['n', 'In hold period', 'Payable ' + e.release, 'CL-7.9']);
  if (['Payable', 'Paid'].includes(e.status)) T.push(['', 'Released to payable', 'You can read it by API', 'CL-7.1']);
  if (['Payable', 'Paid'].includes(e.status)) T.push(['', 'Sent in the scheduled cashback file', 'NB_CASHBACK file', 'CL-7.5']);
  if (P() && e.status === 'Paid') T.push(['', 'Your bank credited the card', 'Credit ref CR-55120', 'CL-7.11']);
  const dot = { '': 'bg-primary-500', b: 'bg-error-300', w: 'bg-warning-300', n: 'bg-grey-50', p: 'border-2 border-dashed border-warning-200 bg-white' };
  return card(`What Happened · ${e.id}`, `${e.type} · ${esc(e.camp)} · ${e.cust}`, tagB('CL-7.16') + `<button type="button" data-x="entry" data-v="" class="${BTN_OUT} h-9 px-3">Close</button>`, `<ol class="flex flex-col gap-3">${T.map((t) => `<li class="flex items-start gap-3" data-req="${t[3]}"><span class="mt-1 size-3 shrink-0 rounded-full ${dot[t[0]]}"></span><span class="flex flex-col"><span class="text-sm font-semibold text-grey-900">${t[1]} ${t[0] === 'p' ? tagP(t[3]) : ''}</span><span class="text-xs font-medium text-grey-100">${esc(t[2])}</span></span></li>`).join('')}</ol>`);
}

/* ---------- Page: Customer Service (Build 09) ---------- */
const TXS = [
  { id: 'NB-TX-8812-4471', date: '2 days ago', merchant: 'Subway', amount: 25, camp: 'Fresh Lunch Cashback', decision: 'Qualified', cb: 3.75, code: '' },
  { id: 'NB-TX-8822-1200', date: '6 days ago', merchant: 'Subway', amount: 18, camp: 'Fresh Lunch Cashback', decision: 'Rejected', cb: 0, code: 'below_min_spend' },
  { id: 'NB-TX-8820-9031', date: '9 days ago', merchant: "McDonald's", amount: 94, camp: 'Family Weekend Meals', decision: 'Rejected', cb: 0, code: 'not_activated' },
  { id: 'NB-TX-8790-1123', date: '20 days ago', merchant: 'Starbucks', amount: 122.67, camp: 'Morning Coffee', decision: 'Reversed', cb: -18.0, code: 'refund_in_hold' },
  { id: 'NB-TX-8770-0019', date: '24 days ago', merchant: 'Subway', amount: 41, camp: 'Fresh Lunch Cashback', decision: 'Rejected', cb: 0, code: 'terminal_mismatch' }];
const TRACE = {
  'NB-TX-8822-1200': [[1, 'Merchant matches: Subway', ''], [1, 'Terminal in campaign: TID-33101 (in store)', ''], [1, 'Card product selected: Nova Platinum', ''], [1, 'Inside campaign dates', ''], [1, 'Customer activated the offer', ''], [0, 'Below minimum spend: AED 18.00 of AED 25.00', 'below_min_spend']],
  'NB-TX-8820-9031': [[1, "Merchant matches: McDonald's", ''], [1, 'Terminal in campaign: TID-21103 (online)', ''], [1, 'Card product selected: Nova Platinum', ''], [1, 'Inside campaign dates', ''], [0, 'Customer did not activate the offer', 'not_activated']],
  'NB-TX-8812-4471': [[1, 'Merchant matches: Subway', ''], [1, 'Terminal in campaign: TID-33101 (in store)', ''], [1, 'Card product selected: Nova Debit', ''], [1, 'Inside campaign dates', ''], [1, 'Customer activated the offer', ''], [1, 'Above minimum spend AED 25.00', ''], [1, '15% of AED 25.00 = AED 3.75. In hold for 30 days', '']],
  'NB-TX-8790-1123': [[1, 'Qualified: AED 18.40 cashback', ''], [0, 'Refund of AED 120.00 inside the hold period', 'refund_in_hold'], [1, 'Reversal entry CB-77120877 for −AED 18.00, linked to the original', '']],
  'NB-TX-8770-0019': [[1, 'Merchant matches: Subway', ''], [0, 'Terminal not in campaign: TID-33188 (added after acceptance)', 'terminal_mismatch']] };
/* Sample customers. Ledger rows: transaction date, posting date, type, description, points, tag rows, running balance. */
const CUSTS = {
  'CUS-7F3A21': { id: 'CUS-7F3A21', tier: 'Silver', since: '14 Feb 2025', consent: ['Nova Bank app', '14 Feb 2025, 09:12', 'CNS-55120'],
    ledger: [['12 Oct', '13 Oct', 'Earn', 'Starbucks · Morning Coffee', 1840, '', 3840], ['20 Oct', '20 Oct', 'Earn reversed', 'Refund on NB-TX-8790-1123', -1800, 'LAF-117', 2040], ['25 Oct', '25 Oct', 'Points redemption', 'RD-22088. 800 points to AED 8.00 cashback. Lots used: 800 from 12 Jan', -800, 'LAF-116 LIT-11', 1240], ['26 Oct', '26 Oct', 'Redemption reversed', 'RD-22088 cancelled. 800 points back with their original expiry dates', 800, 'LAF-118', 2040], ['3 Nov', '4 Nov', 'Points redemption', 'RD-22104. 1,500 points to AED 15.00 cashback. Lots used: 600 from 12 Jan, 900 from 3 Feb', -1500, 'LAF-116 LIT-11', 540], ['8 Nov', '9 Nov', 'Earn', 'Subway · Fresh Lunch Cashback', 375, '', 915]],
    expiry: [['12 Jan 2027', 200], ['3 Feb 2027', 300], ['12 Oct 2027', 40], ['8 Nov 2027', 375]] },
  'CUS-40AA19': { id: 'CUS-40AA19', tier: 'Base', since: '2 Mar 2025', out: '3 Nov 2026', consent: ['Nova Bank app', '2 Mar 2025, 18:40', 'CNS-61877'],
    ledger: [['14 Sep', '15 Sep', 'Earn', 'Carrefour · Weekly Shop', 940, '', 2410], ['2 Oct', '2 Oct', 'Points redemption', 'RD-21950. 1,000 points to AED 10.00 cashback. Lots used: 1,000 from 20 Mar', -1000, 'LAF-116 LIT-11', 1410]],
    expiry: [['20 Mar 2027', 470], ['14 Sep 2027', 940]] } };
/* Member Points sample (26 Nov 2026): the member search needs more than 2 records. Customer Service keeps CUSTS.
   Each ledger ends on the balance. The expiry lots add up to the same balance. */
const RDM = (id, pts, lots) => `${id}. ${pts.toLocaleString('en-US')} points to AED ${(pts / 100).toFixed(2)} cashback. Lots used: ${lots}`;
const MEMBERS = Object.assign({}, CUSTS, {
  'CUS-91C4E7': { id: 'CUS-91C4E7', tier: 'Gold', since: '3 Jan 2025',
    ledger: [['5 Oct', '6 Oct', 'Earn', 'Carrefour · Weekly Shop', 2100, '', 14350], ['19 Oct', '20 Oct', 'Earn', 'Starbucks · Morning Coffee', 660, '', 15010], ['2 Nov', '2 Nov', 'Points redemption', RDM('RD-22097', 5000, '5,000 from 9 Dec'), -5000, 'LAF-116 LIT-11', 10010], ['10 Nov', '11 Nov', 'Earn', 'Subway · Fresh Lunch Cashback', 540, '', 10550]],
    expiry: [['9 Dec 2026', 1250], ['22 Apr 2027', 6000], ['5 Oct 2027', 2100], ['19 Oct 2027', 660], ['10 Nov 2027', 540]] },
  'CUS-2B8D05': { id: 'CUS-2B8D05', tier: 'Platinum', since: '21 Jun 2024',
    ledger: [['28 Sep', '29 Sep', 'Earn', 'Carrefour · Weekly Shop', 3200, '', 44900], ['15 Oct', '16 Oct', 'Earn', 'Starbucks · Morning Coffee', 880, '', 45780], ['1 Nov', '2 Nov', 'Earn', 'Subway · Fresh Lunch Cashback', 720, '', 46500]],
    expiry: [['18 Dec 2026', 8200], ['7 Mar 2027', 14500], ['30 Jun 2027', 19000], ['28 Sep 2027', 3200], ['15 Oct 2027', 880], ['1 Nov 2027', 720]] },
  'CUS-5E10B6': { id: 'CUS-5E10B6', tier: 'Base', since: '9 Sep 2025',
    ledger: [['22 Oct', '23 Oct', 'Earn', 'Subway · Fresh Lunch Cashback', 180, '', 180], ['6 Nov', '7 Nov', 'Earn', 'Starbucks · Morning Coffee', 240, '', 420]],
    expiry: [['22 Oct 2027', 180], ['6 Nov 2027', 240]] },
  'CUS-C7730A': { id: 'CUS-C7730A', tier: 'Silver', since: '30 Nov 2024',
    ledger: [['30 Sep', '1 Oct', 'Earn', 'Carrefour · Weekly Shop', 1250, '', 6900], ['18 Oct', '18 Oct', 'Points redemption', RDM('RD-22061', 2000, '2,000 from 4 Feb'), -2000, 'LAF-116 LIT-11', 4900], ['5 Nov', '6 Nov', 'Earn', 'Starbucks · Morning Coffee', 500, '', 5400]],
    expiry: [['4 Feb 2027', 1150], ['16 Jul 2027', 2500], ['30 Sep 2027', 1250], ['5 Nov 2027', 500]] },
  'CUS-0D4F92': { id: 'CUS-0D4F92', tier: 'Gold', since: '12 May 2025',
    ledger: [['3 Oct', '4 Oct', 'Earn', 'Starbucks · Morning Coffee', 900, '', 17300], ['24 Oct', '25 Oct', 'Earn', 'Carrefour · Weekly Shop', 2700, '', 20000], ['27 Oct', '27 Oct', 'Earn reversed', 'Refund on NB-TX-8801-2210', -2700, 'LAF-117', 17300], ['9 Nov', '10 Nov', 'Earn', 'Subway · Fresh Lunch Cashback', 450, '', 17750]],
    expiry: [['12 May 2027', 7400], ['20 Aug 2027', 9000], ['3 Oct 2027', 900], ['9 Nov 2027', 450]] },
  'CUS-A61E3C': { id: 'CUS-A61E3C', tier: 'Base', since: '18 Aug 2025',
    ledger: [['11 Oct', '12 Oct', 'Earn', 'Subway · Fresh Lunch Cashback', 300, '', 2150], ['29 Oct', '30 Oct', 'Earn', 'Starbucks · Morning Coffee', 420, '', 2570]],
    expiry: [['18 Aug 2027', 1850], ['11 Oct 2027', 300], ['29 Oct 2027', 420]] },
  'CUS-F3829B': { id: 'CUS-F3829B', tier: 'Silver', since: '5 Apr 2025',
    ledger: [['7 Oct', '8 Oct', 'Earn', 'Carrefour · Weekly Shop', 1600, '', 7200], ['2 Nov', '3 Nov', 'Earn', 'Subway · Fresh Lunch Cashback', 350, '', 7550]],
    expiry: [['5 Apr 2027', 3100], ['14 Jun 2027', 2500], ['7 Oct 2027', 1600], ['2 Nov 2027', 350]] },
  'CUS-68B5D1': { id: 'CUS-68B5D1', tier: 'Base', since: '27 Jan 2026',
    ledger: [['16 Oct', '17 Oct', 'Earn', 'Starbucks · Morning Coffee', 360, '', 1010], ['4 Nov', '4 Nov', 'Points redemption', RDM('RD-22110', 500, '500 from 27 Jan'), -500, 'LAF-116 LIT-11', 510]],
    expiry: [['27 Jan 2027', 150], ['16 Oct 2027', 360]] } });
const memFind = (q) => { const v = (q || '').trim().toUpperCase().replace(/\s+/g, ''); return Object.values(MEMBERS).filter((m) => !v || m.id.includes(v) || m.id.replace('-', '').includes(v)); };
function service() {
  const s = S.svc;
  const T = pickTab(s, [['customer', 'Customer']]); s.tab = 'customer';
  if (!P()) s.tab = 'customer';
  let b = '';
  if (s.tab === 'customer') {
    /* Customer Service is for disputed purchases (Dennis, 13 Nov 2026): start from the purchase the customer asks about. The full points ledger is in Loyalty Programmes, Member Points. */
    const types = [['tx', 'Transaction ID', 1], ['customer', 'Customer reference', 1], ['merchant', 'Merchant', 1], ['campaign', 'Campaign', 1], ['entry', 'Cashback entry ID', 0]].filter((t) => t[2] || P());
    b += card('Find the Disputed Purchase', '', tagB('CL-9.1 CL-9.5 CL-9.16') + (P() ? tagP('CL-9.5') : ''),
      `<form data-form="svc" class="grid grid-cols-1 gap-4 lg:grid-cols-4" novalidate>${field('svcType', 'Search by', select('svc.qtype', types.map((t) => [t[0], t[1]]), s.qtype))}<div class="lg:col-span-2">${field('svcQ', 'Value', `<input id="svcQ" data-x="in" data-k="svc.q" class="${INPUT}" value="${esc(s.q)}" autocomplete="off" enterkeyhint="search">`)}</div><div class="flex items-end"><button type="submit" class="${BTN_PRI} w-full">${ic('ph:magnifying-glass', 'size-4')} Search</button></div></form>`);
    if (!s.found && !s.q.trim()) b += `<div class="${CARD} flex flex-col items-center gap-3 px-6 py-16 text-center">${ic('ph:magnifying-glass', 'size-10 text-grey-80')}<p class="text-base font-semibold text-grey-900">Search for a purchase</p><p class="max-w-md text-sm text-grey-200">Try NB-TX-8822-1200 or CUS-7F3A21 in this sample.</p></div>`;
    else if (!s.found) b += `<div class="${CARD} flex flex-col items-center gap-3 px-6 py-16 text-center">${ic('ph:magnifying-glass', 'size-10 text-grey-80')}<p class="text-base font-semibold text-grey-900">No match for “${esc(s.q)}”</p><p class="max-w-md text-sm text-grey-200">Try NB-TX-8822-1200 or CUS-7F3A21 in this sample.</p></div>`;
    else if (s.pick) {
      const cu = CUSTS[s.cust] || CUSTS['CUS-7F3A21'];
      b += card('Choose the Purchase', `${cu.id}, enrolled ${cu.since}`, tagB('CL-9.1 CL-10.22'),
        table(['When', 'Merchant', 'Amount', 'Decision', 'Reason', ''], TXS.map((t) => ({ cells: [t.date, `<span class="font-semibold text-grey-900">${esc(t.merchant)}</span><br><span class="text-xs text-grey-100">${esc(t.camp)}</span>`, aed(t.amount), badge(t.decision, t.decision === 'Qualified' ? 'ok' : t.decision === 'Reversed' ? 'warn' : 'bad'), reasonCell(t.code), `<div class="flex justify-end"><button type="button" class="${BTN_OUT} h-8 px-3" data-x="tx" data-v="${t.id}">Open</button></div>`] })), [2, 4]), false);
    } else {
      const t = TXS.find((x) => x.id === s.tx) || TXS[1], cu = CUSTS[s.cust] || CUSTS['CUS-7F3A21'];
      const fail = (TRACE[t.id] || []).find((x) => !x[0]);
      const tell = { below_min_spend: `The purchase was ${aed(t.amount)}. This offer needs a minimum spend of AED 25.00.`, not_activated: 'The customer did not activate the offer before the purchase.', refund_in_hold: 'The purchase was refunded inside the hold period, so the cashback was reversed.', terminal_mismatch: 'The purchase was at a store terminal that is not in this campaign.' }[t.code] || 'The purchase qualified. The cashback is in hold and becomes payable after the hold period.';
      const kv = (k, v, req) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3"${req ? ` data-req="${req}"` : ''}><span class="text-xs font-medium text-grey-400">${k}</span><span class="text-sm font-semibold text-grey-900">${v}</span></div>`;
      b += card(`${esc(t.merchant)} · ${aed(t.amount)}`, `${t.id} · ${t.date} · ${esc(t.camp)}`, tagB('CL-2.27 CL-9.3 CL-10.22') + `<button type="button" class="${BTN_OUT} h-8 px-3" data-x="svcpick">Other purchases</button>`,
        `<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">${kv('Decision', badge(t.decision, t.decision === 'Qualified' ? 'ok' : t.decision === 'Reversed' ? 'warn' : 'bad'), 'CL-2.27')}${kv('Reason', t.code && REASONS[t.code] ? reasonText(t.code) : 'None', 'CL-2.27')}${kv('Cashback', aed(t.cb), 'CL-9.3')}${kv('Cashback entry', t.decision === 'Rejected' ? 'No entry' : t.decision === 'Reversed' ? 'CB-77120877, reversal' : 'CB-77120412, in hold', 'CL-9.3 CL-10.22')}${kv('Reward reference', t.decision === 'Rejected' ? 'No reward reference' : esc(rwdTx(t.id)), 'CL-9.3 CL-10.22')}${kv('Customer', `${cu.id}${cu.out ? ' · opted out' : ''}`, 'CL-9.1 CL-9.16')}${kv('Card', 'Nova Platinum Credit · no card number', 'CL-9.16')}${kv('Merchant terminal', fail && /Terminal/.test(fail[1]) ? 'TID-33188' : 'TID-33101, in store', 'CL-2.22')}${kv('Customer since', cu.since, 'CL-9.1')}</div>` +
        `<div class="rounded-lg bg-primary-10 px-4 py-3 text-sm font-medium text-grey-900" data-req="CL-2.27"><span class="font-semibold">Reason to give the customer:</span> ${tell}</div>`);
      if (P()) b += `<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">` + card('Decision Trace', '', tagP('CL-9.4'), `<ol class="flex flex-col gap-2">${(TRACE[t.id] || []).map((x) => `<li class="flex items-start gap-2 text-sm">${ic(x[0] ? 'lucide:circle-check' : 'lucide:circle-alert', `size-4 mt-0.5 shrink-0 ${x[0] ? 'text-primary-500' : 'text-error-300'}`)}<span class="flex-1 font-medium text-grey-600">${esc(x[1])}</span>${x[2] ? `<span class="shrink-0 text-xs">${reasonText(x[2])}</span>` : ''}</li>`).join('')}</ol>`) +
        card('Goodwill Credit', '', tagP('CL-9.11 CL-9.12 CL-7.12'), `<form data-form="gw" class="grid grid-cols-1 gap-4 lg:grid-cols-3" novalidate>${field('gwAmt', 'Amount *', `<input id="gwAmt" data-x="in" data-k="svc.gw.amt" class="${INPUT}" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${esc(s.gw.amt)}">`)}${field('gwReason', 'Reason code *', `<select id="gwReason" data-x="in" data-k="svc.gw.reason" class="${INPUT} cursor-pointer"><option value="">Choose a reason</option>${['Goodwill credit', 'Correction: missed purchase', 'Correction: wrong amount'].map((r) => `<option${s.gw.reason === r ? ' selected' : ''}>${r}</option>`).join('')}</select>`)}<div class="flex items-end"><button type="submit" class="${BTN_PRI} w-full">Send for approval</button></div></form>${s.gw.err ? `<p class="text-sm font-semibold text-error-300">${esc(s.gw.err)}</p>` : ''}`) + '</div>';
      else b += `<p class="text-sm font-medium text-grey-600" data-req="CL-9.11 CL-9.12">To correct this purchase, send a written request to Lune. Lune adds a correcting entry to the cashback ledger. ${tagB('CL-9.11')}</p>`;
    }
  } else {
    b += P() ? card('Exception Log', '', tagP('CL-9.7'), table(['Records', 'Field', 'Reason', 'Count'], [['Rows 1,204 to 3,513', 'terminal_id', 'Unknown terminal for MID-33012-118', '2,288'], ['Row 88,410', 'amount', 'Not a number', '1'], ['Rows 120,005 to 120,025', 'currency', 'Missing currency code', '21']].map((r) => ({ cells: r })), [3]), false)
      + card('Campaign Health', '', tagP('CL-11.18 OM-4.13 CL-14.11'), `<div class="grid grid-cols-1 gap-4 lg:grid-cols-3">${camps().filter((c) => c.status === 'live').slice(0, 3).map((c, i) => `<div class="flex flex-col gap-2 rounded-lg border border-grey-20 px-4 py-3"><p class="text-sm font-semibold text-grey-900">${esc(c.brand)} · ${esc(c.name)}</p>${bar([34, 86, 61][i], i ? 'var(--color-warning-300)' : 'var(--color-primary-500)')}<p class="text-xs font-medium text-grey-100">${['Budget 34% used. Healthy.', 'Budget 86% used. Alert sent at 80%.', 'Rejections up 3x: below minimum spend.'][i]}</p>${badge(i ? 'Needs a look' : 'Healthy', i ? 'warn' : 'ok')}</div>`).join('') || note('No live campaigns in the demo data.')}</div>`)
      : '';
    const a = s.alerts;
    if (P()) b += card('Alerts', '', tagP('CL-9.10'), `<div class="flex flex-col gap-2">${[['file', 'Failed files or APIs'], ['run', 'Processing delays'], ['reject', 'Abnormal rejection rates'], ['settle', 'Settlement failures'], ['budget', 'Budget thresholds']].map((x) => check('svc.alerts.' + x[0], a[x[0]], x[1])).join('')}</div><div><button type="button" class="${BTN_PRI}" data-x="toast" data-v="Alerts saved.">Save alerts</button></div>`);
  }
  const role = '';
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Customer Service', '', legend())}${T.length > 1 ? `<div class="flex flex-wrap items-center justify-between gap-3">${tabs(s.tab, T, 'vtab')}${role}</div>` : ''}${b}</div>`;
}

/* ---------- Page: Offer Reports (Build 06) ---------- */
const MON = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const ACT = [5200, 6100, 6900, 7400, 8600, 9100, 8800, 9900, 10400, 11800, 12900, 13600], QTX = [2100, 2600, 3000, 3300, 3900, 4200, 4000, 4600, 4900, 5600, 6200, 6500];
/* Reward currency of the programme a campaign sits in (LAF-11). A cashback programme settles in AED.
   A points programme accrues points. Points become payable cash only when the customer redeems them (LAF-112, LAF-116). */
const curOf = (c) => ((LH_PROGS.find((p) => p.name === progOf(c)) || {}).cur || 'cash');
const PTS_AED = 100; /* 100 points = AED 1, the Nova Rewards redemption value (LAF-112) */
const REDEEM_SHARE = 0.32; /* Share of released points the members redeemed in the period. Sample figure. */
const toPts = (v) => Math.round(v * PTS_AED);
const ptsTxt = (v) => nf(Math.round(v)) + ' points';
const ptsShort = (v) => (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : nf(Math.round(v)));
const kvTile = (label, value, req) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3" data-req="${req}"><span class="text-xs font-medium text-grey-400">${label}</span><span class="text-primary-500 text-base font-semibold">${value}</span></div>`;
/* Reconciliation lines. An entry with a fourth element is a heading for the block under it. */
const reconList = (L) => `<div class="flex flex-col">${L.map((l, i) => l[3]
  ? `<p class="pb-1 pt-4 text-sm font-bold text-grey-900">${l[0]}</p>`
  : `<div class="flex items-center justify-between gap-4 border-b border-grey-20 py-2.5 ${i === L.length - 1 ? 'border-t-2 border-t-grey-900' : ''}" data-req="${l[2]}"><span class="text-sm font-semibold text-grey-600">${l[0]}</span><span class="text-sm font-semibold text-grey-900">${l[1]}</span></div>`).join('')}</div>`;
function reports() {
  const s = S.rep, n = s.period, f = n / 12;
  /* CLO campaigns only. Affiliate results are on their own page, Affiliate Analytics (Dennis, 11 Dec 2026). */
  const all = camps().filter((c) => ['live', 'completed'].includes(c.status) && (!c.kind || c.kind === 'clo'));
  const brands = [...new Set(all.map((c) => c.brand))];
  const sel = s.sel || 'all';
  const chosen = sel === 'all' ? all : sel.startsWith('prog:') ? all.filter((c) => progOf(c) === sel.slice(5)) : sel.startsWith('brand:') ? all.filter((c) => c.brand === sel.slice(6)) : all.filter((c) => 'camp:' + c.id === sel);
  const T = pickTab(s, [['perf', 'Performance'], ['cashback', 'Cashback'], ['tx', 'Transactions'], ['reasons', 'Reason Codes', 1], ['sla', 'Turnaround & SLA', 1]]);
  const progs = [...new Set(all.map(progOf))];
  const opts = [['all', 'All campaigns']].concat(progs.map((x) => ['prog:' + x, 'Programme: ' + x])).concat(brands.map((x) => ['brand:' + x, 'All ' + x + ' campaigns'])).concat(all.map((c) => ['camp:' + c.id, c.brand + ' · ' + c.name]));
  /* Sample figures for each campaign. Every total is the sum of the selected campaigns. */
  const from = txFrom(n);
  const st = (c) => { const t = txTotals(c, campTxData(c).rows, from); const acts = c.activations || 0; return { c, aud: c.audience || 0, views: Math.max(c.views || 0, acts), acts, q: t.q, qn: t.qn, spend: Math.round(t.spend), acc: t.acc, rev: t.rev, hold: t.hold, pay: t.pay }; };   // from the campaign transactions
  const R = chosen.map(st); const sum = (key) => R.reduce((a, r) => a + r[key], 0);
  const one = chosen.length === 1 ? chosen[0] : null;
  const head = `<div class="flex flex-wrap items-end justify-between gap-3"><div class="flex flex-wrap items-end gap-3" data-req="CL-10.19 CL-10.5 OM-7.3 OM-7.6 LAF-182"><div style="min-width:18rem">${field('rep.sel', 'Programme, brand or campaign', select('rep.sel', opts, sel))}</div><div class="w-44">${field('rep.period', 'Period', select('rep.period', [[3, 'Last 3 months'], [6, 'Last 6 months'], [12, 'Last 12 months']], n))}</div></div><div class="flex items-center gap-2" data-req="LAF-175 OM-7.6"><button type="button" class="${BTN_OUT}" data-x="export" data-v="CSV">${ic('ph:download-simple', 'size-4')} Export CSV</button><button type="button" class="${BTN_OUT}" data-x="export" data-v="PDF">${ic('ph:download-simple', 'size-4')} Export PDF</button>${P() ? `<button type="button" class="${BTN_OUT}" data-x="toast" data-v="Scheduled delivery is set." data-req="CL-10.29 CL-10.31">${ic('ph:calendar-blank', 'size-4')} Schedule</button>${tagP('CL-10.29 CL-10.31')}` : ''}${tagB('LAF-175 OM-7.6')}</div></div>${P() ? `<p class="flex items-center gap-2 text-xs font-medium text-grey-100" data-req="CL-10.14"><span class="size-2 rounded-full bg-primary-300"></span>Data to yesterday. Last successful run 06:04 GST. ${tagP('CL-10.14')}</p>` : ''}<div>${tabs(s.tab, T, 'rtab')}</div>`;
  const scope = one ? `${esc(one.brand)} · ${esc(one.name)}` : sel.startsWith('prog:') ? `${esc(sel.slice(5))} programme` : sel.startsWith('brand:') ? `All ${esc(sel.slice(6))} campaigns` : `All ${chosen.length} campaigns`;
  let b = '';
  if (s.tab === 'perf') {
    b += KPIS([kpi('Audience', 'ph:users-three-fill', nf(sum('aud')), 'Customers with a selected card', 'CL-10.1 CL-10.18 OM-7.1'), kpi('Offer Views', 'ph:eye-fill', nf(sum('views')), `Last ${n} months`, 'CL-10.1'), kpi('Activations', 'ph:user-circle-check-fill', nf(sum('acts')), (sum('views') ? `${(sum('acts') / sum('views') * 100).toFixed(1)}% of views` : 'No views yet'), 'CL-10.1'), kpi('Qualifying Purchases', 'ph:seal-check-fill', nf(sum('q')), `${aed0(sum('spend'))} spend`, 'CL-10.1')]);
    { const F = [['Offer seen', sum('views'), 'CL-10.3'], ['Activated', sum('acts'), 'CL-10.3'], ['Qualifying purchase', sum('q'), 'CL-10.3'], ['Cashback earned', sum('qn'), 'CL-10.15']]; b += card('Offer Funnel', `${scope}`, tagB('CL-10.4 OM-7.2'), `<div class="flex flex-col gap-3">${F.map((x, i) => `<div class="grid items-center gap-3" style="grid-template-columns:9.5rem minmax(0,1fr) 5.5rem" data-req="${x[2]}"><span class="text-sm font-semibold text-grey-600">${x[0]}</span>${bar(x[1] / F[0][1] * 100)}<span class="text-right text-sm font-semibold text-grey-900">${nf(x[1])}<br><span class="text-xs font-medium text-grey-100">${i ? (x[1] / F[i - 1][1] * 100).toFixed(1) + '%' : '100%'}</span></span></div>`).join('')}</div>`); }
    { const m = MON.slice(-n), sa = ACT.slice(-n).reduce((x, y) => x + y, 0), sq = QTX.slice(-n).reduce((x, y) => x + y, 0), A = ACT.slice(-n).map((v) => Math.round(v * sum('acts') / sa)), Q = QTX.slice(-n).map((v) => Math.round(v * sum('q') / sq)), mx = Math.max(...A, 1); b += card('Performance Over Time', `${scope} · activations and qualifying purchases by month`, tagB('CL-10.2'), `<div class="flex items-end gap-2" style="height:12rem">${A.map((v, i) => `<div class="flex h-full flex-1 flex-col justify-end gap-1" data-req="CL-10.2" title="${m[i]}: ${nf(v)} activations, ${nf(Q[i])} purchases"><div class="flex flex-1 items-end justify-center gap-0.5"><span style="height:${v / mx * 100}%;width:40%;background:var(--color-primary-500);border-radius:3px 3px 0 0"></span><span style="height:${Q[i] / mx * 100}%;width:40%;background:var(--color-primary-300);border-radius:3px 3px 0 0"></span></div><span class="text-center text-xs font-medium text-grey-100">${m[i]}</span></div>`).join('')}</div><div class="flex gap-4 text-xs font-medium text-grey-400"><span class="flex items-center gap-1.5"><i style="width:10px;height:10px;border-radius:2px;background:var(--color-primary-500)"></i>Activations</span><span class="flex items-center gap-1.5"><i style="width:10px;height:10px;border-radius:2px;background:var(--color-primary-300)"></i>Qualifying purchases</span></div>`); }
    b += card('Results by Campaign', `${scope} · last ${n} months`, tagB('CL-10.1 CL-10.5 CL-10.7 CL-10.18 OM-7.1') + (P() ? tagP('CL-10.5 CL-10.12 CL-10.13') : ''), table(['Campaign', 'Programme', 'Audience', 'Views', 'Activations', 'Activation rate', 'Qualifying', 'Spend', 'Reward earned'], R.map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${esc(r.c.brand)}</span> · ${esc(r.c.name)}`, badge(progOf(r.c), 'out'), nf(r.aud), nf(r.views), nf(r.acts), r.views ? (r.acts / r.views * 100).toFixed(1) + '%' : '–', nf(r.q), aed0(r.spend), curOf(r.c) === 'points' ? ptsTxt(toPts(r.acc)) : aed0(r.acc)] })), [2, 3, 4, 5, 6, 7, 8]), false);
  } else if (s.tab === 'cashback') {
    /* Each programme has one reward currency (LAF-11). A points programme never accrues payable cashback.
       Columns follow the programme in the filter above. A mixed selection keeps one table and labels each row. */
    const Rc = R.filter((r) => curOf(r.c) === 'cash'), Rp = R.filter((r) => curOf(r.c) === 'points');
    const add = (A, k) => A.reduce((a, r) => a + r[k], 0);
    const cashAcc = add(Rc, 'acc'), cashRev = add(Rc, 'rev'), cashHold = add(Rc, 'hold'), cashPay = add(Rc, 'pay');
    const pAcc = toPts(add(Rp, 'acc')), pRev = toPts(add(Rp, 'rev')), pHold = toPts(add(Rp, 'hold')), pRel = toPts(add(Rp, 'pay'));
    const pRedeem = Math.round(pRel * REDEEM_SHARE), pOut = pRel - pRedeem;
    const redeemAed = pRedeem / PTS_AED, liabAed = pOut / PTS_AED;
    const onlyCash = !Rp.length, onlyPts = !Rc.length;
    /* A redemption belongs to the member, not to one campaign. Redemption figures show for a whole programme only. */
    const progScope = sel === 'all' || sel.startsWith('prog:');
    if (onlyCash) b += KPIS([kpi('Accrued', 'ph:coins-fill', aed0(sum('acc')), `Last ${n} months`, 'CL-10.15'), kpi('Reversed', 'ph:arrow-counter-clockwise', aed0(sum('rev')), 'Refunds in the hold period', 'CL-7.9'), kpi('In Hold', 'ph:hourglass', aed0(sum('hold')), 'Refunds can still reverse it', 'CL-7.7'), kpi('Payable', 'ph:wallet', aed0(sum('pay')), 'Past the hold period', 'CL-7.1 LAF-183')]);
    else if (onlyPts) b += KPIS([kpi('Points Accrued', 'ph:coins-fill', ptsShort(pAcc), `Last ${n} months`, 'LAF-121'), kpi('Points Reversed', 'ph:arrow-counter-clockwise', ptsShort(pRev), 'Refunds in the hold period', 'LAF-117 CL-7.9'), kpi('Points Pending', 'ph:hourglass', ptsShort(pHold), 'In the hold period. Refunds can still reverse them', 'CL-7.7'), progScope ? kpi('Points Outstanding', 'ph:wallet', ptsShort(pOut), `Liability ${aed0(liabAed)} at 100 points = AED 1`, 'LAF-124 LAF-112') : kpi('Points Released', 'ph:wallet', ptsShort(pRel), `Money value ${aed0(pRel / PTS_AED)} at 100 points = AED 1`, 'LAF-124 LAF-112')]);
    else b += KPIS([kpi('Cash Payable', 'ph:money-wavy-fill', aed0(cashPay + redeemAed), 'Cashback payable plus redeemed points', 'CL-7.1 LAF-183'), kpi('Cashback In Hold', 'ph:hourglass', aed0(cashHold), 'Cashback programmes only', 'CL-7.7'), kpi('Points Outstanding', 'ph:wallet', ptsShort(pOut), `Liability ${aed0(liabAed)} at 100 points = AED 1`, 'LAF-124 LAF-112'), kpi('Points Redeemed', 'ph:seal-check-fill', ptsShort(pRedeem), `${aed0(redeemAed)} payable cash`, 'LAF-112 LAF-116')]);
    if (onlyPts && progScope) b += card('Redemptions', '', tagB('LAF-112 LAF-116 CL-7.1'),
      `<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">${kvTile('Points redeemed', ptsTxt(pRedeem), 'LAF-112 LAF-116')}${kvTile('Redemption value', '100 points = AED 1', 'LAF-112')}${kvTile('Cash payable from redemptions', aed0(redeemAed), 'CL-7.1 LAF-183')}</div>`);
    if (!one) {
      const nm = (r) => `<span class="font-semibold text-grey-900">${esc(r.c.brand)}</span> · ${esc(r.c.name)}`;
      const strong = (v) => `<span class="font-semibold text-grey-900">${v}</span>`;
      const head = onlyCash ? ['Campaign', 'Programme', 'Accrued', 'Reversed', 'In hold', 'Payable']
        : onlyPts ? ['Campaign', 'Programme', 'Points accrued', 'Points reversed', 'Points pending', 'Points released', 'Money value']
        : ['Campaign', 'Programme', 'Accrued', 'Reversed', 'Pending', 'Released', 'Money value'];
      const rows = onlyCash ? R.map((r) => ({ cells: [nm(r), badge(progOf(r.c), 'out'), aed0(r.acc), aed0(-r.rev), aed0(r.hold), strong(aed0(r.pay))] }))
        : R.map((r) => { const pt = curOf(r.c) === 'points';
          return { cells: [nm(r), badge(progOf(r.c), 'out'), pt ? ptsTxt(toPts(r.acc)) : aed0(r.acc), '−' + (pt ? ptsTxt(toPts(r.rev)) : aed0(r.rev)), pt ? ptsTxt(toPts(r.hold)) : aed0(r.hold), strong(pt ? ptsTxt(toPts(r.pay)) : aed0(r.pay)), aed0(pt ? r.pay : r.hold + r.pay)] }; });
      const title = onlyCash ? 'Payable Cashback by Campaign' : onlyPts ? 'Points by Campaign' : 'Settlement by Campaign';
      const sub = onlyCash ? `${scope} · last ${n} months`
        : onlyPts ? `${scope} · last ${n} months. Money value is what the points are worth if every member redeems them.`
        : `${scope} · last ${n} months. Cashback campaigns settle in AED. Points campaigns settle when the member redeems.`;
      b += card(title, sub, tagB('LAF-171 LAF-183 CL-10.15' + (onlyCash ? '' : ' LAF-124')), table(head, rows, onlyCash ? [2, 3, 4, 5] : [2, 3, 4, 5, 6]), false);
    }
    const cashL = [['Qualifying transactions', nf(add(Rc, 'q')), 'CL-2.27'], ['Cashback calculated', aed0(cashAcc), 'CL-7.1'], ['Reversed (refunds in hold)', aed0(-cashRev), 'CL-7.9'], ['Still in hold', aed0(-cashHold), 'CL-7.7'], ['Released to payable', aed0(cashPay), 'CL-7.1'], ['Sent in the cashback file', aed0(cashPay), 'CL-7.5']];
    const ptsL = [['Qualifying transactions', nf(add(Rp, 'q')), 'CL-2.27'], ['Points issued', ptsTxt(pAcc), 'LAF-121'], ['Points reversed (refunds in hold)', '−' + ptsTxt(pRev), 'LAF-117 CL-7.9'], ['Points in the hold period', '−' + ptsTxt(pHold), 'CL-7.7'], ['Points released to the member', ptsTxt(pRel), 'CL-7.1']].concat(progScope ? [['Points redeemed', '−' + ptsTxt(pRedeem), 'LAF-112 LAF-116'], ['Points outstanding', ptsTxt(pOut), 'LAF-124'], ['Liability at 100 points = AED 1', aed0(liabAed), 'LAF-124 LAF-112'], ['Cash payable from redemptions', aed0(redeemAed), 'CL-7.1 LAF-183']] : [['Money value at 100 points = AED 1', aed0(pRel / PTS_AED), 'LAF-124 LAF-112']]);
    const L = onlyCash ? cashL.concat([['Difference', 'AED 0', 'CL-7.14']])
      : onlyPts ? (progScope ? ptsL.concat([['Sent in the cashback file', aed0(redeemAed), 'CL-7.5'], ['Difference', 'AED 0', 'CL-7.14']]) : ptsL)
      : [[`Cashback programmes: ${[...new Set(Rc.map((r) => progOf(r.c)))].join(', ')}`, '', '', 1]].concat(cashL, [[`Points programmes: ${[...new Set(Rp.map((r) => progOf(r.c)))].join(', ')}`, '', '', 1]], ptsL, [['Cash payable, both programmes', aed0(cashPay + redeemAed), 'CL-7.1 CL-7.14']]);
    b += card('Reconciliation', `${scope}`, tagB('CL-7.14 CL-10.16 LAF-59' + (onlyCash ? '' : ' LAF-170')), reconList(L));
  } else if (s.tab === 'tx') {
    b += (S.rcg ? reasonGlossary() : '') + card('Transactions', `${scope}`, `<button type="button" class="${BTN_OUT}" data-x="rcg">Reason codes</button><button type="button" class="${BTN_OUT}" data-x="export" data-v="CSV" data-req="LAF-175">${ic('ph:download-simple', 'size-4')} Export CSV</button>` + tagB('CL-9.3 LAF-168 LAF-169'), txTable(chosen, from, 'r' + sel + n, !one), false);
  } else if (s.tab === 'reasons') {
    const RC = [['not_activated', 41], ['below_min_spend', 22], ['terminal_mismatch', 14], ['outside_dates', 9], ['cap_customer', 7], ['budget_used', 4], ['card_bin_not_selected', 3]].map(([k, n]) => [REASONS[k][0], n, k]);
    b += card('Why Purchases Did Not Earn', `${scope}`, tagP('CL-10.11 CL-10.10'), `<div class="flex flex-col gap-3">${RC.map((x) => `<div class="grid items-center gap-3" style="grid-template-columns:minmax(10rem,15rem) minmax(0,1fr) 6rem"><span class="text-sm">${reasonText(x[2])}</span>${bar(x[1] / 45 * 100)}<span class="text-right text-sm font-semibold text-grey-900">${x[1]}%</span></div>`).join('')}</div>`);
  } else if (s.tab === 'sla') {
    b += card('Campaign Turnaround', '', tagP('CL-10.33 OM-11.12'), `<div class="flex flex-col gap-3">${[['Merchant request to Lune review', 1.2, 2], ['Lune review to your decision', 2.6, 3], ['Your acceptance to live', 0.8, 1]].map((x) => `<div class="grid items-center gap-3" style="grid-template-columns:minmax(12rem,16rem) minmax(0,1fr) 8rem"><span class="text-sm font-semibold text-grey-600">${x[0]}</span>${bar(x[1] / 3.2 * 100)}<span class="text-right text-sm font-semibold text-grey-900">${x[1]} days<br><span class="text-xs font-medium ${x[1] <= x[2] ? 'text-primary-400' : 'text-error-300'}">Target ${x[2]}, ${x[1] <= x[2] ? 'met' : 'missed'}</span></span></div>`).join('')}</div>`);
  }
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Campaign Analytics', '', legend())}${head}${b}</div>`;
}

/* ---------- Campaign details: Rules tab (Build 01, bank view) ---------- */
function rulesTab(c) {
  const r = S.rules[c.id] ||= { activation: 'optin', stacking: 'stack', days: [0, 1, 2, 3, 4, 5, 6], capDay: '', type: 'percent' };
  const min = +((c.desc.match(/Minimum spend AED (\d+)/) || [])[1] || 0);
  const others = camps().filter((x) => x.id !== c.id && x.brand === c.brand && ['live', 'accepted', 'pending_review'].includes(x.status));
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let b = card('Rules Lune Sent for Review', '', tagB('CL-3.18 CL-11.3'),
    `<div class="grid grid-cols-1 gap-3 md:grid-cols-3">${[['Offer type', 'Percent per purchase', 'CL-3.4'], ['Cashback', c.cashback + '%', 'CL-3.4'], ['Minimum spend', min ? aed0(min) : 'None', 'CL-3.5'], ['Cap per transaction', aed0((c.capTx || Math.max(5, Math.round(c.cap * 0.4 / 5) * 5))), 'OM-8.7'], ['Cap per customer for the campaign', aed0(c.cap), 'CL-3.3'], ['Campaign budget', aed0(c.budget), 'CL-3.11'], ['Activation', 'Customer activates in your app', 'CL-5.2'], ['Priority group', `${esc(c.brand)} offers · ${seedOf(c.id) % 3 + 1} of 3. Highest that qualifies pays`, 'LAF-94 LAF-95'], ['Hold period', c.refund + ' days', 'CL-7.9']].map((x) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3" data-req="${x[2]}"><span class="text-xs font-medium text-grey-400">${x[0]}</span><span class="text-primary-500 text-base font-semibold">${x[1]}</span></div>`).join('')}</div>`);
  if (P()) {
    b += card('Overlap Check', '', tagP('CL-11.11'), others.length ? table(['Campaign', 'Status', 'Cashback', 'Result'], others.map((x) => ({ cells: [esc(x.brand + ' · ' + x.name), badge(x.status.replace('_', ' '), 'out'), x.cashback + '%', r.stacking === 'exclusive' ? badge('Only one pays', 'ok') : badge('Both pay on the same purchase', 'warn')] })), [2]) : `<div class="px-6">${note('No other campaign at this merchant overlaps with these dates.')}</div>`, false);
  }
  return `<div class="flex flex-col gap-6">${legend()}${b}</div>`;
}


/* ---------- Page: Loyalty Programme (bank view; Lune ops sets up, bank approves and manages) ---------- */
/* Gamification (LAF-205 to LAF-210): Lune sets up each rule in Pulse Admin. The bank only selects which rules run on its programme. Selecting is the bank's approval (LAF-208). */
S.game = [
  { type: 'Mission', name: 'Five a month', crit: '5 purchases at participating merchants in a calendar month', reward: '500 points', valid: '1 Nov 2026 to 31 Jan 2027', st: 'Selected', rows: 'LAF-205', done: 6120 },
  { type: 'Streak', name: 'Weekly regular', crit: 'A purchase every week for 4 weeks. Resets after a week with no purchase. One missed week is allowed', reward: '250 points at week 4', valid: '1 Nov 2026 to 28 Feb 2027', st: 'Selected', rows: 'LAF-206', done: 2380 },
  { type: 'Badge', name: 'Coffee lover', crit: '10 purchases at coffee shops in 90 days', reward: 'Badge and 100 points', valid: '1 Oct 2026 to 31 Dec 2026', st: 'Selected', rows: 'LAF-207', done: 1915 },
  { type: 'Mission', name: 'Go digital', crit: 'Log in to the app and activate 3 offers in 30 days', reward: '200 points', valid: '1 Dec 2026 to 31 Mar 2027', st: 'New from Lune', rows: 'LAF-205 LAF-210', done: 0 }
];
S.events = [['Birthday', '200 points', 'Once a year', 1, 'LAF-210'], ['Card anniversary', '300 points', 'Once a year', 1, 'LAF-210'], ['Referral: the referred customer activates a card', '500 points to the referrer', 'Up to 5 a year', 1, 'LAF-79 LAF-210'], ['Personal loan opened', '1,000 points', 'Once per loan', 1, 'LAF-79 LAF-209'], ['Savings account opened', '1,000 points', 'Once per account', 1, 'LAF-209'], ['First app login of the month', '20 points', 'Once a month', 0, 'LAF-79 LAF-210']];
S.prog = { tab: 'overview', tpl: [{ seg: 'New members', ch: 'Email', st: 'Approved' }, { seg: 'Gold and Platinum', ch: 'SMS', st: 'Approved' }, { seg: 'Points expiring in 30 days', ch: 'Email', st: 'Preview' }, { seg: 'No purchase in 90 days', ch: 'SMS', st: 'Preview' }] };
const TIERS = [['Base', '1x', 'Every customer', 41200], ['Silver', '1.25x', '6,000 points in 12 months', 9800], ['Gold', '1.5x', '15,000 points in 12 months, or a Nova Platinum Credit or Nova World Elite card', 6100], ['Platinum', '2x', '40,000 points in 12 months', 1150]];
const TPL_VARS = { name: 'Nova Points', points: '1,840', balance: '3,840', tier: 'Gold', expiry: '20 Mar 2027', expiring: '470', merchant: 'Carrefour', offer: '10% back on your weekly shop' };
const TPL_MSG = {
  'New members': { en: ['Welcome to {{name}}', 'You now earn {{name}} on every purchase with your Nova card.\nYour balance: {{balance}} points.', 'Welcome to {{name}}. Your balance is {{balance}} points. Open the Nova app to see your offers.'], ar: ['مرحبًا بك في {{name}}', 'أنت الآن تكسب {{name}} مع كل عملية شراء ببطاقة نوفا.\nرصيدك: {{balance}} نقطة.', 'مرحبًا بك في {{name}}. رصيدك {{balance}} نقطة. افتح تطبيق نوفا لترى عروضك.'] },
  'Gold and Platinum': { en: ['Your {{tier}} offer this week', 'As a {{tier}} member, you earn more at {{merchant}}: {{offer}}.', 'Nova {{tier}}: {{offer}} at {{merchant}}. Activate it in the Nova app.'], ar: ['عرض {{tier}} لهذا الأسبوع', 'بصفتك عضو {{tier}}، تكسب أكثر لدى {{merchant}}: {{offer}}.', 'نوفا {{tier}}: {{offer}} لدى {{merchant}}. فعّله في تطبيق نوفا.'] },
  'Points expiring in 30 days': { en: ['{{expiring}} points expire on {{expiry}}', '{{expiring}} of your {{name}} expire on {{expiry}}.\nRedeem them in the Nova app before then.', '{{expiring}} Nova Points expire on {{expiry}}. Redeem them in the Nova app.'], ar: ['{{expiring}} نقطة تنتهي في {{expiry}}', '{{expiring}} من {{name}} تنتهي في {{expiry}}.\nاستبدلها في تطبيق نوفا قبل ذلك.', '{{expiring}} نقطة نوفا تنتهي في {{expiry}}. استبدلها في تطبيق نوفا.'] },
  'No purchase in 90 days': { en: ['We have offers for you', 'Earn {{name}} again at {{merchant}}: {{offer}}.', 'Earn Nova Points again: {{offer}} at {{merchant}}. See it in the Nova app.'], ar: ['لدينا عروض لك', 'اكسب {{name}} مجددًا لدى {{merchant}}: {{offer}}.', 'اكسب نقاط نوفا مجددًا: {{offer}} لدى {{merchant}}. شاهده في تطبيق نوفا.'] },
};
/* A bank can have more than one programme (product owner and CTO, 12 Nov 2026). Lune operations sets each one up in Pulse Admin; the bank sees them here. */
const LH_PROGS = [{ id: 'nova', name: 'Nova Rewards', kind: 'Reward currency: Points', cur: 'points' }];
/* Programme records from the shared store (006). Pulse Admin sets them; this page shows them read only. */
const SPROG = (pid) => { const PS = window.PulseStore, L = PS && PS.programmesOf ? PS.programmesOf('Nova Bank') : []; return L.find((p) => p.id === (pid === 'everyday' ? 'novaeveryday' : pid)) || null; };
const PSEED = { nova: { name: 'Nova Rewards', st: 'Live', cur: 'points', mods: { tiers: 1, bonus: 1, game: 1 }, pts: { name: 'Nova Points', earn: '100 points = AED 1', red: '100 points = AED 1', months: 12, order: 'earliest' } }, everyday: { name: 'Nova Everyday Cashback', st: 'Live', cur: 'cash', mods: { tiers: 0, bonus: 0, game: 0 } } };
const progRec = (pid) => SPROG(pid) || PSEED[pid] || { name: '', st: 'Live', cur: 'cash', mods: {} };
const progFlags = (r) => ({ cur: r.cur, tiers: r.mods.tiers ? 1 : 0, bonus: r.mods.bonus ? 1 : 0, game: r.mods.game ? 1 : 0 });
const progRows = (r) => [['Name', esc(r.name), 'LAF-10'], ['Status', esc(r.st), 'LAF-17'], ['Market', 'UAE (currency AED)', 'LAF-13 LAF-21']].concat(r.cur === 'points' && r.pts ? [['Point name', esc(r.pts.name), 'LAF-18 LAF-112'], ['Earn value', r.pts.earn, 'LAF-112'], ['Redemption value', r.pts.red, 'LAF-112'], ['Point expiry', r.pts.months + ' months from the earn date', 'LAF-113'], ['Points used first', r.pts.order === 'oldest' ? 'Oldest earn date first' : 'Earliest expiry first', 'LAF-116']] : []);
/* Tiers as Pulse Admin set them: [name, multiplier, qualifies with, members]. Members only for the tiers the sample data knows. */
const tiersNow = (pid) => {
  const r = SPROG(pid); if (!r || !r.tiers) return pid === 'nova' ? TIERS : [];
  const u = (v) => (r.cur === 'points' ? nf(v) + ' points' : 'AED ' + nf(v) + ' card spend');
  return r.tiers.map((t, i) => { const was = pid === 'nova' ? TIERS.find((x) => x[0] === t.name) : null;
    return [esc(t.name), +t.mult + 'x', i ? [u(t.up) + ' in 12 months'].concat(t.cards && t.cards.length ? ['a ' + t.cards.map(esc).join(' or ') + ' card'] : []).join(', or ') : 'Every customer', was ? was[3] : null]; });
};
const tiersCard = (pid) => card('Tiers', '', tagB('LAF-131 LAF-133 LAF-140') + tagB('LAF-92'),
  table(['Tier', 'Multiplier', 'Qualifies with (any one)', 'Members'], tiersNow(pid).map((t) => ({ attr: 'data-req="LAF-133 LAF-137"', cells: [`<span class="font-semibold text-grey-900">${t[0]}</span>`, t[1], `<span class="whitespace-normal">${t[2]}</span>`, t[3] == null ? '–' : nf(t[3])] })), [3]) + `<p class="flex flex-wrap items-center gap-2 px-6 text-sm font-medium text-grey-600" data-req="LAF-140">Lune manages tiers for your programme. To change a tier, send a written request to Lune. ${tagB('LAF-140')}</p>`, false);
/* Feature flags (LAF-6, LAF-11): Lune sets them for each programme. The bank sees them read only.
   Each flag shows or hides its SDK component and turns its backend calculation on or off (deck review, 13 Nov 2026). */
/* Reward currency (LAF-11): one required choice per programme, Cashback or Points. Lune sets it in Pulse Admin. */
const CURS = { cash: ['Cashback', 'Your app shows rewards as cash amounts, such as AED 25. Pulse posts cashback.', 'CL-3.7'], points: ['Points', 'Your app shows rewards as points, such as 2,500 pts. Pulse posts points lots. Points convert to cashback when the customer redeems.', 'LAF-110 LAF-112'] };
const FLAGS = [['tiers', 'Tiers', 'Tier status and progress', 'Tier assessment and tier multipliers', 'LAF-131'], ['bonus', 'Bonus campaigns', 'Bonus offers', 'Bonus points on top of the base rate', 'LAF-121 LAF-149'], ['game', 'Gamification', 'Missions, streaks and badges', 'Progress and rewards for each rule', 'LAF-205 LAF-208']];
const flagsCard = (on) => card('Feature Flags', '', tagB('LAF-6 LAF-11'),
  `<div class="flex flex-col gap-3"><div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-grey-20 px-4 py-3" data-req="${CURS[on.cur][2]}"><span class="flex min-w-0 flex-col gap-0.5"><span class="text-sm font-semibold text-grey-600">Reward currency: ${CURS[on.cur][0]}</span><span class="whitespace-normal text-xs font-medium text-grey-100">${CURS[on.cur][1]}</span></span><span class="flex items-center gap-2">${tagB(CURS[on.cur][2])}</span></div>${FLAGS.map((f) => { const v = !!on[f[0]]; return `<div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-grey-20 px-4 py-3" data-req="${f[4]}"><span class="flex min-w-0 flex-col gap-0.5 ${v ? '' : 'opacity-60'}"><span class="text-sm font-semibold text-grey-600">${f[1]}</span><span class="whitespace-normal text-xs font-medium text-grey-100">SDK: ${f[2]} · Calculation: ${f[3]}</span></span><span class="flex items-center gap-2">${tagB(f[4])}${badge(v ? 'On' : 'Off', v ? 'ok' : 'out')}</span></div>`; }).join('')}</div>`);
function programme() {
  const s = S.prog; s.pid ||= 'nova';
  const pg = LH_PROGS.find((x) => x.id === s.pid) || LH_PROGS[0];
  const pick = `<div class="flex flex-wrap items-end gap-3"><div style="min-width:18rem">${field('prog.pid', 'Programme', select('prog.pid', LH_PROGS.map((x) => [x.id, x.name + ' · ' + x.kind]), pg.id))}</div><p class="pb-2 text-sm font-medium text-grey-100">${LH_PROGS.length} programmes in your bank. Lune operations sets them up. You see each one here.</p></div>`;
  if (pg.id !== 'nova') {
    const r2 = progRec(pg.id), T2 = [['overview', 'Overview']].concat(r2.mods.tiers ? [['tiers', 'Tiers']] : [], [['messages', 'Messages']]); if (!T2.some((t) => t[0] === s.tab)) s.tab = 'overview';
    let b2 = '';
    if (s.tab === 'overview') {
      if (pg.id === 'everyday') b2 += KPIS([kpi('Customers Earning', 'ph:users-three-fill', '21,640', 'Last 30 days', 'CL-10.1'), kpi('Live Campaigns', 'ph:seal-percent', '6', 'In this programme', 'LAF-168'), kpi('Cashback This Month', 'ph:coins-fill', aed0(48210), 'Accrued', 'CL-10.15'), kpi('Payable', 'ph:wallet', aed0(31940), 'Past the hold period', 'CL-7.1')]);
      b2 += `<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">` + card('Programme', '', tagB('LAF-10 LAF-17'), `<div class="grid grid-cols-2 gap-3">${progRows(r2).concat(pg.id === 'everyday' ? [['Card programmes', 'Nova Debit', 'CL-3.13']] : []).map((x) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3" data-req="${x[2]}"><span class="text-xs font-medium text-grey-400">${x[0]}</span><span class="text-sm font-semibold text-grey-900">${x[1]}</span></div>`).join('')}</div>`)
        + flagsCard(progFlags(r2)) + '</div>';
    } else if (s.tab === 'tiers') {
      b2 += tiersCard(pg.id);
    } else {
      b2 += card('Customer Messages', '', tagB('LAF-185 LAF-190'), table(['Event', 'Languages'], [['Cashback earned', 'English, Arabic'], ['Cashback payable', 'English, Arabic'], ['Offer expiring soon', 'English, Arabic']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, r[1]] }))), false);
    }
    return `<div class="flex flex-col gap-6 pb-8">${pageHead('Loyalty Programmes', ``, legend())}${pick}${tabs(s.tab, T2, 'ptab')}${b2}</div>`;
  }
  const T = [['overview', 'Overview'], ['members', 'Member Points'], ['tiers', 'Tiers'], ['game', 'Missions and Badges'], ['messages', 'Messages']];
  let b = '';
  if (s.tab === 'overview') {
    b += KPIS([kpi('Points Outstanding', 'ph:coins-fill', '18.4M', 'Liability AED 184,000', 'LAF-124'), kpi('Members', 'ph:users-three-fill', '58,250', 'With a points balance', 'LAF-111'), kpi('Issued This Month', 'ph:seal-check-fill', '2.1M', 'Base, tier and bonus', 'LAF-121'), kpi('Expiring in 90 Days', 'ph:hourglass', '640K', 'Forecast with your method', 'LAF-115 LAF-129 LAF-172', 'today')]);
    b += `<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">` + card('Programme', '', tagB('LAF-10 LAF-17'),
      `<div class="grid grid-cols-2 gap-3">${progRows(progRec('nova')).map((x) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3" data-req="${x[2]}"><span class="text-xs font-medium text-grey-400">${x[0]}</span><span class="text-primary-500 text-base font-semibold">${x[1]}</span></div>`).join('')}</div>`)
      + flagsCard(progFlags(progRec('nova'))) + '</div>';
  } else if (s.tab === 'tiers') {
    b += tiersCard('nova');
    b += card('How Customers Qualify', '', tagB('LAF-134 LAF-137 LAF-138'),
      `<ol class="flex flex-col gap-2 text-sm font-medium text-grey-600">${[['Points earned in the last 12 months, assessed every month.', 'LAF-134 LAF-138'], ['A tier can have more than one qualifying criterion, such as points or card product. Any one is enough. The customer gets the highest tier whose conditions are met.', 'LAF-137'], ['Separate thresholds for upgrade, renewal and downgrade.', 'LAF-142'], ['Tier moves apply from a set date. Pulse sends an event so you can message the customer.', 'LAF-139'], ['Tiers can also qualify on the customer’s whole relationship with the bank. Lune’s team sets the weighting.', 'LAF-211']].concat(P() ? [['Grace periods and soft landing over more than one level.', 'LAF-143', 1], ['Lune’s team sets a manual tier with a reason code and end date.', 'LAF-144', 1]] : []).map((x) => `<li class="flex flex-wrap items-start gap-2"><span class="flex-1">${x[0]}</span>${x[2] ? tagP(x[1]) : tagB(x[1])}</li>`).join('')}</ol>`)
    ;
    b += card('Tier Reports', '', tagB('LAF-141'),
      table(['Tier', 'Members', 'Points issued this month'], tiersNow('nova').map((t) => { const k = TIERS.findIndex((x) => x[0] === t[0]); return { cells: [`<span class="font-semibold text-grey-900">${t[0]}</span>`, t[3] == null ? '–' : nf(t[3]), k < 0 ? '–' : nf([612000, 268000, 231000, 74000][k])] }; }), [1, 2]), false);
    if (P()) {
      b += card('Tier Movement', '', tagP('LAF-141 LAF-143'),
        table(['Tier', 'Upgraded in', 'Renewed', 'Downgraded out', 'In grace period', 'Extra points from multiplier'], [['Silver', 412, 1840, 96, 51, '42,800'], ['Gold', 188, 1210, 64, 37, '96,300'], ['Platinum', 41, 280, 12, 9, '58,100']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, nf(r[1]), nf(r[2]), nf(r[3]), nf(r[4]), r[5]] })), [1, 2, 3, 4, 5]), false);
    }
  } else if (s.tab === 'members') {
    s.mcust ||= 'CUS-7F3A21'; s.mq ||= ''; const cu = MEMBERS[s.mcust] || MEMBERS['CUS-7F3A21'], L = cu.ledger, hits = memFind(s.mq);
    const earned = L.filter((l) => l[2] === 'Earn').reduce((a, l) => a + l[4], 0), redeemed = -L.filter((l) => l[2] === 'Points redemption').reduce((a, l) => a + l[4], 0) - L.filter((l) => l[2] === 'Redemption reversed').reduce((a, l) => a + l[4], 0);
    const tr = TIERS.find((t) => t[0] === cu.tier) || TIERS[0], bal = (m) => m.ledger[m.ledger.length - 1][6];
    b += card('Find a Member', '', tagB('LAF-170 CL-9.16'),
      `<form data-form="mem" class="flex flex-wrap items-end gap-3" novalidate><div style="flex:1 1 16rem;max-width:28rem">${field('memQ', 'Customer reference', `<input id="memQ" data-x="in" data-k="prog.mq" class="${INPUT}" value="${esc(s.mq)}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search">`)}</div><button type="submit" class="${BTN_PRI} h-9">${ic('ph:magnifying-glass', 'size-4')} Search</button></form>`
      + (hits.length ? `<p class="text-sm font-medium text-grey-100" aria-live="polite">${s.mq.trim() ? `${hits.length} ${hits.length === 1 ? 'match' : 'matches'} for “${esc(s.mq.trim())}”` : 'Members with the most recent activity'}</p><div style="margin:0 -1.5rem">${table(['Customer reference', 'Tier', 'Balance', 'Member since', 'Status', ''], hits.map((m) => ({ attr: m.id === cu.id ? 'style="background:var(--color-primary-10,#f1f7f5)"' : '', cells: [`<span class="font-semibold text-grey-900">${m.id}</span>`, m.tier, nf(bal(m)), m.since, m.out ? badge('Opted out', 'warn') : badge('Active', 'ok'), `<div class="flex justify-end"><button type="button" class="${m.id === cu.id ? BTN_PRI : BTN_OUT} h-8 px-3" data-x="mpick" data-v="${m.id}"${m.id === cu.id ? ' aria-current="true"' : ''}>${m.id === cu.id ? 'Selected' : 'Open'}</button></div>`] })), [2])}</div>`
        : `<div class="flex flex-col items-center gap-3 px-6 py-10 text-center" aria-live="polite">${ic('ph:magnifying-glass', 'size-10 text-grey-80')}<p class="text-base font-semibold text-grey-900">No match for “${esc(s.mq.trim())}”</p><p class="max-w-md text-sm text-grey-200">Check the reference. Try CUS-7F3A21 in this sample.</p></div>`));
    b += `<div class="flex flex-wrap items-center gap-3" id="memDetail"><h3 class="${CARD_H}">${cu.id}</h3>${badge(cu.tier, 'info')}${cu.out ? badge('Opted out', 'warn') : badge('Active', 'ok')}</div>`;
    b += KPIS([kpi('Balance', 'ph:coins-fill', nf(L[L.length - 1][6]), cu.out ? 'Opted out on ' + cu.out : 'Member since ' + cu.since, 'LAF-170'), kpi('Earned', 'ph:seal-check-fill', nf(earned), 'Last 90 days, after reversals', 'LAF-170'), kpi('Redeemed', 'ph:wallet', nf(redeemed), 'Last 90 days', 'LAF-170'), kpi('Tier', 'ph:identification-badge', tr[0], tr[1] + ' multiplier', 'LAF-170 LAF-92')]);
    b += card('Points Ledger', '', tagB('LAF-35 LAF-170'),
      table(['Transaction date', 'Posting date', 'Type', 'Description', 'Points', 'Balance'], L.map((l) => ({ cells: [l[0], l[1], l[5] ? `<span class="flex flex-col gap-1">${l[2]}${tagB(l[5])}</span>` : l[2], `<span class="whitespace-normal">${esc(l[3])}</span>`, `<span class="font-semibold ${l[4] < 0 ? 'text-error-300' : 'text-grey-900'}">${l[4] > 0 ? '+' : l[4] < 0 ? '−' : ''}${nf(Math.abs(l[4]))}</span>`, nf(l[6])] })), [4, 5]), false);
    b += card('Expiry Schedule', '', tagB('LAF-36'),
      `<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">${cu.expiry.map((x) => `<div class="flex flex-col gap-1 rounded-lg border border-grey-20 px-4 py-3" data-req="LAF-36"><span class="text-xs font-medium text-grey-400">${x[0]}</span><span class="text-primary-500 text-base font-semibold">${nf(x[1])} points</span></div>`).join('')}</div>`);
  } else if (s.tab === 'game') {
    const g = S.game, nw = g.filter((x) => x.st === 'New from Lune').length;
    b += KPIS([kpi('Rules Running', 'ph:seal-percent', String(g.filter((x) => x.st === 'Selected').length), 'Selected for Nova Rewards', 'LAF-208'), kpi('New from Lune', 'ph:info-fill', String(nw), nw ? 'Waiting for your selection' : 'Nothing waiting', 'LAF-208'), kpi('Completed This Month', 'ph:seal-check-fill', nf(g.reduce((a, x) => a + x.done, 0)), 'Missions, streaks and badges', 'LAF-207'), kpi('Points Awarded', 'ph:coins-fill', '4.1M', 'From missions and events', 'LAF-121')]);
    b += card('Missions, Streaks and Badges', '', tagB('LAF-205 LAF-206') + tagB('LAF-207 LAF-208'),
      table(['Rule', 'Completion criteria', 'Reward', 'Valid', 'Completed', 'Status', ''], g.map((x, i) => ({ attr: `data-req="${x.rows} LAF-208"`, cells: [`<span class="flex flex-col"><span class="font-semibold text-grey-900">${x.name}</span><span class="text-xs font-medium text-grey-400">${x.type}</span></span>`, `<span class="whitespace-normal" style="min-width:12rem;max-width:18rem;display:block">${x.crit}</span>`, `<span class="whitespace-normal" style="display:block;max-width:9rem">${x.reward}</span>`, `<span class="flex flex-col">${x.valid.split(' to ')[0]}<span class="text-xs font-medium text-grey-400">to ${x.valid.split(' to ')[1]}</span></span>`, nf(x.done), badge(x.st, x.st === 'Selected' ? 'ok' : x.st === 'New from Lune' ? 'warn' : 'out'),
        `<div class="flex justify-end gap-2">${x.st === 'Selected' ? `<button type="button" class="${BTN_OUT} h-8 px-3" data-x="gsel" data-v="${i}:off">Stop</button>` : `<button type="button" class="${BTN_PRI} h-8 px-3" data-x="gsel" data-v="${i}:on">Select</button>${x.st === 'New from Lune' ? `<button type="button" class="${BTN_OUT} h-8 px-3" data-x="gsel" data-v="${i}:no">Decline</button>` : ''}`}</div>`] })), [4, 6]) + `<p class="px-6 text-sm font-medium text-grey-600" data-req="LAF-208">For a new rule, ask Lune. A selected rule goes live on its start date.</p>`, false);
    b += card('Event Rewards', '', tagB('LAF-79 LAF-209 LAF-210'),
      table(['Event', 'Reward', 'Limit', 'Status', ''], S.events.map((x, i) => ({ attr: `data-req="${x[4]}"`, cells: [`<span class="font-semibold text-grey-900">${x[0]}</span>`, x[1], x[2], badge(x[3] ? 'Selected' : 'Not selected', x[3] ? 'ok' : 'out'), `<div class="flex justify-end"><button type="button" class="${x[3] ? BTN_OUT : BTN_PRI} h-8 px-3" data-x="esel" data-v="${i}">${x[3] ? 'Stop' : 'Select'}</button></div>`] })), [4]), false);
  } else {
    b += card('Customer Messages', '', tagB('LAF-185 LAF-190'),
      table(['Event', 'Languages'], [['Points earned', 'English, Arabic'], ['Points expiring soon', 'English, Arabic'], ['Tier upgrade', 'English, Arabic']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, r[1]] }))) + ``, false);
    b += card('Message Templates', '', tagB('LAF-213 CL-12.4'),
      table(['Segment', 'Channel', 'Status', ''], s.tpl.map((t, i) => ({ attr: 'data-req="LAF-213 CL-12.4"', cells: [`<span class="font-semibold text-grey-900">${t.seg}</span>`, t.ch, badge(t.st, t.st === 'Approved' ? 'ok' : 'warn'), `<div class="flex justify-end gap-2"><button type="button" class="${BTN_OUT} h-8 px-3" data-x="tplprev" data-v="${i}">Preview</button>${t.st === 'Approved' ? '' : `<button type="button" class="${BTN_PRI} h-8 px-3" data-x="tplok" data-v="${i}">Approve</button>`}</div>`] })), [3]), false);
    if (s.prev != null && s.tpl[s.prev]) {
      const t = s.tpl[s.prev], M = TPL_MSG[t.seg] || TPL_MSG['New members'];
      const v = (x) => x.replace(/\{\{(\w+)\}\}/g, (_, k) => `<span class="rounded bg-primary-10 px-1 font-semibold text-primary-500" title="Approved variable: ${k}">${esc(TPL_VARS[k] || k)}</span>`);
      const box = (lang, m, rtl) => `<div class="flex min-w-0 flex-col gap-2 rounded-lg border border-grey-20 bg-white px-5 py-4" ${rtl ? 'dir="rtl"' : ''}><span class="text-xs font-bold uppercase text-grey-400">${lang}</span>${t.ch === 'Email' ? `<span class="text-sm font-semibold text-grey-900">${v(m[0])}</span>` : ''}<p class="whitespace-pre-line text-sm font-medium text-grey-600">${v(t.ch === 'Email' ? m[1] : m[2])}</p></div>`;
      b += card(`Preview: ${esc(t.seg)} · ${t.ch}`, 'Sample customer. Highlighted values come from approved variables.', tagB('LAF-213 CL-12.4') + `<button type="button" class="${BTN_OUT} h-8 px-3" data-x="tplclose">Close</button>`, `<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">${box('English', M.en)}${box('Arabic', M.ar, 1)}</div>`);
    }
  }
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Loyalty Programmes', '', legend())}${pick}${tabs(s.tab, T, 'ptab')}${b}</div>`;
}

/* ---------- Wave 2 helpers ---------- */
const DAYMS = 86400000, T0 = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); })();
const dd = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const dayOf = (iso) => Math.round((new Date(iso).getTime() - T0) / DAYMS);
const SAMPLE = badge('Sample data', 'warn');
const STATUS_L = { live: ['Live', 'ok'], pending_review: ['Waiting for your review', 'warn'], completed: ['Completed', 'out'], rejected: ['Rejected', 'bad'] };
const stBadge = (c) => { const x = STATUS_L[c.status] || [c.status, 'out']; return badge(x[0], x[1]); };
const flow = (steps) => `<div class="grid grid-cols-1 gap-3 md:grid-cols-${steps.length}">${steps.map((x, i) => `<div class="flex flex-col gap-2 rounded-lg border ${x[3] ? 'border-dashed border-warning-200' : 'border-grey-20'} px-4 py-3"><p class="text-xs font-bold uppercase text-grey-400">Step ${i + 1}</p><p class="text-sm font-semibold text-grey-900">${x[0]}</p><p class="text-xs font-medium text-grey-100">${x[1]}</p>${x[3] ? tagP(x[2]) : tagB(x[2])}</div>`).join('')}</div>`;

/* ---------- Page: Ranking & Testing (Build 02) ---------- */
S.rank = { tab: 'feed', maxOffers: '12', rotate: true, behaviour: true, tests: [{ id: 'EXP-07', name: 'Dining rate test', a: 'Subway 15%', b: 'Subway 20%', hold: '10', status: 'Running', day: 9 }], t: { name: '', a: '', b: '', hold: '10', err: '' } };
function ranking() {
  const s = S.rank, T = pickTab(s, [['feed', 'Offer Feed'], ['tests', 'Tests'], ['lift', 'Lift', 1], ['model', 'Model Health', 1]]);
  const live = camps().filter((c) => c.status === 'live');
  let b = '';
  if (s.tab === 'feed') {
    b += card('How Pulse Chooses Offers', '', tagB('CL-4.2 CL-4.3'),
      flow([['Match', 'The audience rule and the card BIN select the eligible customers.', 'CL-4.2'], ...(P() ? [['Score', 'ML ranks only the offers that the rules allow.', 'CL-4.2 CL-4.3', 1]] : []), ['Assign', 'Pulse assigns the offer to them at launch.', 'CL-4.2']]));
    const order = live.slice().sort((x, y) => (y.dAct || 0) - (x.dAct || 0) || new Date(x.end) - new Date(y.end));
    b += card('Feed Order Today', '', tagB('CL-4.10 CL-4.18'),
      table(['Rank', 'Offer', 'Activations, last 7 days', 'Ends'], order.map((c, i) => ({ cells: [String(i + 1), `<span class="font-semibold text-grey-900">${esc(c.brand)}</span> · ${esc(c.name)}`, nf((c.dAct || 1) * 137), dd(c.end)] })), [2]), false);
    b += propBox('Feed Settings', 'CL-4.17 CL-4.18 CL-4.10',
      `<div class="grid grid-cols-1 gap-4 md:grid-cols-2">${field('maxOffers', 'Maximum offers for each customer', select('maxOffers', [['8', '8'], ['12', '12'], ['20', '20']], s.maxOffers), 'Set it by programme, channel or segment.')}</div>
       ${check('rank.rotate', s.rotate, 'Rotate the offer set', 'Customers do not see the same set each visit. Rules and priorities still apply.')}
       ${check('rank.behaviour', s.behaviour, 'Update ranking after each customer’s own activity')}`);
  } else if (s.tab === 'tests') {
    b += card('Compare Offers Today', '', tagB('CL-4.11 CL-4.12'),
      table(['Campaign', 'Audience', 'Views', 'Activations', 'Activation rate'], live.slice(0, 3).map((c) => ({ cells: [`<span class="font-semibold text-grey-900">${esc(c.brand)}</span> · ${esc(c.name)}`, nf(c.audience), nf(c.views || 0), nf(c.activations || 0), ((c.activations || 0) / Math.max(1, c.views || 1) * 100).toFixed(1) + '%'] })), [1, 2, 3, 4])
      + `<p class="text-sm font-medium text-grey-600">An audience rule can also leave out a fixed group of customers. ${tagB('CL-4.12')}</p>`);
    if (P()) {
      const t = s.t;
      b += card('New Test', '', tagP('CL-4.11 CL-4.12 LAF-158'),
        `<form data-form="exp" class="grid grid-cols-1 gap-4 lg:grid-cols-4" novalidate>${field('exName', 'Test name *', `<input id="exName" data-x="in" data-k="rank.t.name" class="${INPUT}" autocomplete="off" value="${esc(t.name)}">`)}${field('exA', 'Version A *', `<input id="exA" data-x="in" data-k="rank.t.a" class="${INPUT}" placeholder="Offer or creative" autocomplete="off" value="${esc(t.a)}">`)}${field('exB', 'Version B *', `<input id="exB" data-x="in" data-k="rank.t.b" class="${INPUT}" placeholder="Offer or creative" autocomplete="off" value="${esc(t.b)}">`)}${field('exHold', 'Holdout group (% of audience)', `<input id="exHold" data-x="in" data-k="rank.t.hold" class="${INPUT}" inputmode="numeric" value="${esc(t.hold)}">`, 'The same customers stay out for the whole test.', t.err)}<div class="lg:col-span-4"><button type="submit" class="${BTN_PRI}">Start test</button></div></form>`
        + table(['Test', 'Version A', 'Version B', 'Holdout', 'Status'], s.tests.map((x) => ({ cells: [`<span class="font-semibold text-grey-900">${x.id}</span> · ${esc(x.name)}`, esc(x.a), esc(x.b), x.hold + '%', badge(x.status + (x.day ? ', day ' + x.day : ''), 'info')] }))));
    }
  } else if (s.tab === 'lift') {
    {
      b += `<div class="flex flex-wrap items-center gap-2">${SAMPLE}<span class="text-xs font-medium text-grey-100">Test EXP-07, day 9. Numbers are for the prototype only.</span></div>`;
      b += KPIS([kpi('Spend per Customer, Test', 'ph:coins-fill', 'AED 412', 'Customers who saw the offer', 'CL-10.6'), kpi('Spend per Customer, Control', 'ph:users-three-fill', 'AED 371', 'Holdout group', 'CL-10.6'), kpi('Incremental Spend', 'ph:seal-check-fill', '+11.1%', 'Test against control', 'CL-10.8'), kpi('Confidence', 'ph:presentation-chart-fill', '95%', 'Significant', 'CL-4.11')]);
      b += card('Lift by Campaign', '', tagP('CL-10.8 CL-10.24 OM-7.1'),
        table(['Campaign', 'Incremental spend', 'Incremental visits', 'Method'], [['Subway · Fresh Lunch Cashback', '+11.1%', '+0.4 per customer', 'Stable holdout'], ['Carrefour · Weekly Groceries', '+6.8%', '+0.2 per customer', 'Stable holdout']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, r[1], r[2], r[3]] })), [1, 2]), false);
    }
  } else {
    b += card('Model Health', '', tagP('CL-4.14 CL-10.9'),
      `<div class="flex flex-wrap items-center gap-2">${SAMPLE}</div>` + table(['Measure', 'Value', 'Status'], [['Customers with a score', '96.2%', 'ok'], ['Offers ranked in the top 3 at least once', '41 of 46', 'ok'], ['Input drift since last training', 'Low', 'ok'], ['Last retrained', '3 weeks ago', 'info']].map((r) => ({ cells: [r[0], r[1], badge(r[2] === 'ok' ? 'Normal' : 'Scheduled', r[2])] }))), false);
  }
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Ranking & Testing', '', legend())}${tabs(s.tab, T, 'rktab')}${b}</div>`;
}

/* ---------- Page: Campaign Operations (Build 08) ---------- */
S.ops = { tab: 'calendar', sign: { config: true, audience: true, mids: true, testing: false, comms: false, budget: true, legal: false }, decided: '',
  chg: { camp: '', type: 'topup', value: '', from: '', err: '' }, chgs: [] };
const SIGN = [['config', 'Configuration', 'Lune operations'], ['audience', 'Audience', 'Lune operations'], ['mids', 'Merchant and MIDs', 'Merchant'], ['testing', 'Testing', 'Lune operations'], ['comms', 'Customer messages', 'Lune operations'], ['budget', 'Budget and funding', 'Merchant'], ['legal', 'Legal and content', 'Bank']];
const CHG = { topup: ['Budget top-up', 'CL-11.25'], extend: ['End date extension', 'CL-11.25'], content: ['Content refresh', 'CL-11.25 CL-12.8'], rate: ['Cashback rate', 'CL-11.14'] };
function campOps() {
  const s = S.ops, T = pickTab(s, [['calendar', 'Campaigns by Date'], ['readiness', 'Readiness', 1], ['changes', 'Live Changes', 1], ['library', 'Library', 1]]);
  const all = camps().filter((c) => c.status !== 'rejected');
  const live = all.filter((c) => c.status === 'live'), pend = all.filter((c) => c.status === 'pending_review');
  let b = '';
  if (s.tab === 'calendar') {
    b += card('Campaigns by Date', '', tagB('CL-11.17 CL-11.1 OM-11.8'),
      table(['Campaign', 'Starts', 'Ends', 'Status'], all.slice().sort((x, y) => new Date(x.start) - new Date(y.start)).map((c) => ({ cells: [`<span class="font-semibold text-grey-900">${esc(c.brand)}</span> · ${esc(c.name)}${c.ref ? ` <span class="text-grey-100">${c.ref}</span>` : ''}`, dd(c.start), dd(c.end), stBadge(c)] }))), false);
  } else if (s.tab === 'readiness') {
    if (P()) {
      const c = pend[0] || all[0], done = SIGN.filter((x) => s.sign[x[0]]).length;
      b += card(`Readiness: ${esc(c.brand)} · ${esc(c.name)}`, `Starts ${dd(c.start)}. Each owner signs off. Then the launch owner records go or no-go.`, tagP('CL-11.22 OM-11.3'),
        `<div class="flex flex-col gap-1">${SIGN.map((x) => `<div class="flex flex-wrap items-center justify-between gap-3 border-b border-grey-20 py-1">${check('ops.sign.' + x[0], s.sign[x[0]], x[1], x[2])}${badge(s.sign[x[0]] ? 'Signed off' : 'Waiting', s.sign[x[0]] ? 'ok' : 'warn')}</div>`).join('')}</div>
        <div class="flex flex-wrap items-center gap-3"><span class="text-sm font-semibold text-grey-600">${done} of ${SIGN.length} signed off</span>${bar(done / SIGN.length * 100)}</div>
        <div class="flex flex-wrap gap-3"><button type="button" class="${BTN_PRI}" data-x="golive" data-v="go" ${done < SIGN.length ? 'disabled' : ''}>Record go</button><button type="button" class="${BTN_OUT}" data-x="golive" data-v="nogo">Record no-go</button>${s.decided ? badge(s.decided, s.decided.startsWith('Go') ? 'ok' : 'bad') : ''}</div>`);
    }
  } else if (s.tab === 'changes') {
    if (P()) {
      const q = s.chg, opt = live.map((c) => [String(c.id), c.brand + ' · ' + c.name]); if (!q.camp && opt[0]) q.camp = opt[0][0];
      const cc = live.find((c) => String(c.id) === q.camp) || {};
      b += card('Request a Change', '', tagP('CL-11.23 OM-11.6'),
        `<form data-form="chg" class="grid grid-cols-1 gap-4 lg:grid-cols-4" novalidate>${field('chCamp', 'Live campaign', `<select id="chCamp" data-x="in" data-k="ops.chg.camp" class="${INPUT} cursor-pointer">${opt.map((o) => `<option value="${o[0]}"${o[0] === q.camp ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`)}${field('chType', 'Change', `<select id="chType" data-x="in" data-k="ops.chg.type" class="${INPUT} cursor-pointer">${Object.keys(CHG).map((k) => `<option value="${k}"${k === q.type ? ' selected' : ''}>${CHG[k][0]}</option>`).join('')}</select>`)}${field('chVal', 'New value *', `<input id="chVal" data-x="in" data-k="ops.chg.value" class="${INPUT}" autocomplete="off" value="${esc(q.value)}" placeholder="${q.type === 'topup' ? 'AED 50,000' : q.type === 'extend' ? 'New end date' : q.type === 'rate' ? '15%' : 'What changes'}">`)}${field('chFrom', 'Effective from *', `<input id="chFrom" type="date" data-x="in" data-k="ops.chg.from" class="${INPUT}" value="${esc(q.from)}">`, '', q.err)}
        <div class="flex flex-col gap-2 rounded-lg bg-grey-10 px-4 py-3 lg:col-span-4"><p class="text-sm font-bold text-grey-900">Impact before you approve ${tagP('CL-11.14')}</p><p class="text-sm font-medium text-grey-600">Customers in the audience: <b>${nf(cc.audience || 0)}</b>. Activated customers: <b>${nf(cc.activations || 0)}</b>. The new terms apply from the effective date. Cashback that Pulse already recorded does not change.</p></div>
        <div class="lg:col-span-4"><button type="submit" class="${BTN_PRI}">Send for approval</button></div></form>`
        + (s.chgs.length ? table(['Change', 'Campaign', 'Type', 'New value', 'From', 'Status'], s.chgs.map((x) => ({ cells: [`<span class="font-semibold text-grey-900">${x.id}</span>`, esc(x.camp), CHG[x.type][0] + ' ' + tagP(CHG[x.type][1]), esc(x.value), x.from, badge('Waiting for approval', 'warn')] }))) : ''));
    }
  } else if (s.tab === 'pause') {
    b += card('Suspend Activity', '', tagB('CL-11.24'), note('To pause after launch, contact your Lune partnership lead.'));
    if (P()) b += card('Pause Part of the Programme', '', tagP('CL-11.24 OM-11.7'),
      table(['Paused', 'Reason', 'Owner', 'Since', 'Status'], [['Merchant: Subway, MID-33012-118', 'Wrong configuration', 'Lune operations', '2 days ago', 'Resumed', 'ok'], ['Channel: Email', 'Merchant request', 'Lune operations', 'Today', 'Paused', 'bad']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, r[1], r[2], r[3], badge(r[4], r[5])] }))), false);
  } else {
    if (P()) b += `<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">` + card('Templates', '', tagP('CL-11.5 OM-11.5'),
      table(['Template', 'Holds', ''], [['Weekend dining 10%', 'Rules, content, audience', 'tpl'], ['Grocery monthly 20%', 'Rules, content, MIDs', 'tpl'], ['Carrefour · Weekly Groceries', 'Past campaign', 'clone']].map((r) => ({ cells: [`<span class="font-semibold text-grey-900">${r[0]}</span>`, r[1], `<button type="button" class="${BTN_OUT}" data-x="toast" data-v="${r[2] === 'clone' ? 'Cloned as a draft with the same rules and content.' : 'Draft created from the template.'}">${r[2] === 'clone' ? 'Clone' : 'Use'}</button>`] }))), false)
      + card('Tags and Versions', '', tagP('CL-11.7 CL-12.8'),
      `<div class="flex flex-wrap gap-2">${['Q4 push', 'Dining', 'Card: Platinum'].map((t) => badge(t, 'info')).join('')}</div>`) + '</div>';
  }
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Campaign Operations', P() ? 'Plan, launch and change your Pulse campaigns.' : 'Your Pulse campaigns with their dates and status.', legend())}${tabs(s.tab, T, 'otab')}${b}</div>`;
}

/* ---------- Routing into the LuneHub shell ---------- */
const PAGES = { '/pulse/cashback': ['Cashback & Settlement', settle], '/pulse/customer-service': ['Customer Service', service], '/pulse/reports': ['Campaign Analytics', reports], '/pulse/programme': ['Loyalty Programme', programme], '/pulse/ranking': ['Ranking & Testing', ranking], '/pulse/campaign-ops': ['Campaign Operations', campOps], '/pulse/affiliate-manager': ['Affiliate Manager', () => affiliatePage()], '/pulse/affiliate-analytics': ['Affiliate Analytics', () => affAnalytics()], '/pulse/redemption-catalogue': ['Redemption Catalogue', () => redemptionPage()], '/pulse/redemption-analytics': ['Redemption Analytics', () => redemptionAnalytics()] };
const orig = { match: H.match, render: H.render.bind(H), after: H.after.bind(H) };
let last = null;
H.match = (p) => !!PAGES[p] || orig.match(p);
H.render = (p, user, opts = {}) => {
  if (!PAGES[p]) return orig.render(p, user, opts);
  last = { p, user, opts };
  document.title = PAGES[p][0] + ' | Lune Hub';
  return H.shell(p, user, `<main class="4xl:max-w-(--breakpoint-4xl) 5xl:max-w-(--breakpoint-5xl) mx-auto h-full max-w-(--breakpoint-3xl) p-5">${PAGES[p][1]()}</main>`, opts);
};
H.after = (p) => (PAGES[p] ? null : orig.after(p));
const rerender = () => {
  const p = (location.hash.replace(/^#/, '') || '').split('?')[0];
  if (PAGES[p] && last) { const sc = $('#scroller'), y = sc ? sc.scrollTop : 0; $('#app').innerHTML = H.render(p, last.user, last.opts); const s2 = $('#scroller'); if (s2) s2.scrollTop = y; }
  else if (window.__PULSE_RENDER) { window.__PULSE_RENDER(); }
};

/* ---------- Card programmes (CL-3.13, CL-3.12): the bank groups BINs into card programmes on Card Management.
   On an offer that Lune sent, the bank selects card programmes, card products by BIN, or both, before it accepts (CL-11.3, OM-2.1). ---------- */
const CARD_PROGS = [{ id: 'cp1', name: 'Nova Premium Credit', cards: [1, 2, 3] }, { id: 'cp2', name: 'Nova Debit', cards: [4, 7] }];
const dbCards = () => (window.__PULSE_DB ? window.__PULSE_DB().cards : []);
const progCards = (id) => ((CARD_PROGS.find((p) => p.id === id) || {}).cards || []);
const progsCovered = (sel) => CARD_PROGS.filter((p) => { const live = p.cards.filter((id) => dbCards().some((k) => k.id === id && !k.archived)); return live.length && live.every((id) => sel.includes(id)); });
const CHK = (on) => `<span role="checkbox" aria-checked="${on}" class="flex size-4 shrink-0 items-center justify-center rounded-sm border ${on ? 'border-primary-500 bg-primary-500 text-white' : 'border-grey-40 bg-white'}">${on ? ic('ph:check-bold', 'size-3') : ''}</span>`;
/* Campaign details, Card Products card: programme picker above the BIN list (the base list stays the BIN picker). */
/* The bank chooses the programme for each offer when it reviews it (product owner, 12 Nov 2026). */
S.pgSel = S.pgSel || {};
const pgChosen = (c) => (['live', 'completed'].includes(c.status) ? progOf(c) : S.pgSel[c.id] || '');
const pgBlock = (c, editable) => editable
  ? `<div class="flex flex-col gap-3 px-6" data-req="LAF-9 CL-11.3"><p class="flex flex-wrap items-center gap-2 text-sm font-semibold text-grey-600">1. Programme ${tagB('LAF-9 CL-11.3')}</p><div class="grid grid-cols-1 gap-3 lg:grid-cols-2">${LH_PROGS.filter((p) => (p.st || 'Live') === 'Live').map((p) => { const on = S.pgSel[c.id] === p.name; return `<button type="button" data-x="pgpick" data-v="${c.id}|${esc(p.name)}" class="flex items-center gap-3 rounded-lg border px-4 py-3 text-left ${on ? 'border-primary-300 bg-primary-10' : 'border-grey-20 bg-white hover:bg-grey-10'}" aria-pressed="${on}"><span class="flex size-4 shrink-0 items-center justify-center rounded-full border ${on ? 'border-primary-500' : 'border-grey-50'}">${on ? '<span class="size-2 rounded-full bg-primary-500"></span>' : ''}</span><span class="flex flex-col gap-1"><span class="text-sm font-semibold text-grey-900">${esc(p.name)}</span><span class="text-xs font-medium text-grey-200">${esc(p.kind)}</span></span></button>`; }).join('')}</div></div>`
  : `<div class="flex flex-col gap-2 px-6" data-req="LAF-9 CL-11.3"><p class="text-sm font-semibold text-grey-600">Programme ${tagB('LAF-9')}</p><p class="text-sm font-medium text-grey-600">${esc(pgChosen(c) || 'Not chosen')}</p></div>`;
const progPicker = (c, sel, list, editable) => {
  if (!list.length) return pgBlock(c, editable);
  const names = (ids) => ids.map((id) => (dbCards().find((k) => k.id === id) || {}).name).filter(Boolean);
  if (!editable) {
    const cov = progsCovered(sel);
    return pgBlock(c, false) + `<div class="flex flex-col gap-2 px-6" data-req="CL-3.13"><p class="text-sm font-semibold text-grey-600">Card programmes ${tagB('CL-3.13')}</p><p class="text-sm font-medium text-grey-600">${cov.length ? esc(cov.map((p) => p.name).join(', ')) : 'No card programme. Card products selected by BIN.'}</p></div><p class="px-6 text-sm font-semibold text-grey-600">Card products by BIN ${tagB('CL-3.12')}</p>`;
  }
  const live = list.map((k) => k.id);
  return pgBlock(c, true) + `<div class="flex flex-col gap-3 px-6" data-req="CL-3.13 CL-11.3">
    <p class="flex flex-wrap items-center gap-2 text-sm font-semibold text-grey-600">2. Card programmes ${tagB('CL-3.13')}</p>
    <div class="grid grid-cols-1 gap-3 lg:grid-cols-2">${CARD_PROGS.map((p) => {
      const ids = p.cards.filter((id) => live.includes(id)); const on = ids.length && ids.every((id) => sel.includes(id));
      return `<div class="flex items-center justify-between gap-4 rounded-lg border px-4 py-3 cursor-pointer ${on ? 'border-primary-300 bg-primary-10' : 'border-grey-20 bg-white hover:bg-grey-10'}" data-act="toggle-prog" data-prog="${p.id}" data-req="CL-3.13" role="button" tabindex="0" aria-pressed="${!!on}"><div class="flex items-center gap-3">${CHK(!!on)}<div class="flex flex-col gap-1"><p class="text-sm font-semibold text-grey-600">${esc(p.name)}</p><p class="text-xs font-medium text-grey-200">${esc(names(ids).join(', '))}</p></div></div><p class="shrink-0 text-xs font-semibold text-grey-400">${ids.length} BIN${ids.length === 1 ? '' : 's'}</p></div>`;
    }).join('')}</div>
    <p class="flex flex-wrap items-center gap-2 text-sm font-semibold text-grey-600">3. Card products by BIN ${tagB('CL-3.12')}</p>
    
  </div>`;
};
const acceptHint = (c, n) => (n && S.pgSel[c.id] ? '' : `<span class="text-xs font-medium text-grey-200" data-req="CL-3.12 CL-3.13 LAF-9">Choose the programme and a card programme or card product to accept.</span>`);
const canAccept = (c, n) => !!(n && S.pgSel[c.id]);
/* Card Management: card programmes and their BINs, read only. Lune applies BIN changes so the ledger stays correct.
   The bank sends a written change request to Lune (deck review, 13 Nov 2026). */
S.cprog = { open: false, prog: 'cp1', text: '', err: '', sent: [] };
const progList = () => {
  const f = S.cprog;
  const rows = CARD_PROGS.map((p) => ({ cells: [`<span class="font-semibold text-grey-900">${esc(p.name)}</span>`, `<span class="block whitespace-normal">${esc(p.cards.map((id) => { const k = dbCards().find((x) => x.id === id); return k ? `${k.name} (${k.bin.slice(0, 6)})` : ''; }).filter(Boolean).join(', '))}</span>`, nf(p.cards.reduce((a, id) => a + ((dbCards().find((x) => x.id === id && !x.archived) || {}).holders || 0), 0))] }));
  const form = !f.open ? `<div class="px-6"><button type="button" data-x="cpnew" class="${BTN_OUT}">${ic('ph:envelope-simple', 'size-4')} Request a BIN change</button></div>`
    : `<form data-form="cpreq" class="flex flex-col gap-3 border-t border-grey-20 px-6 pt-4" novalidate><div class="grid grid-cols-1 gap-4 lg:grid-cols-3">${field('cpProg', 'Card programme', `<select id="cpProg" data-x="in" data-k="cprog.prog" class="${INPUT} cursor-pointer">${CARD_PROGS.map((p) => `<option value="${p.id}"${f.prog === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`)}<div class="lg:col-span-2">${field('cpText', 'Change to make *', `<textarea id="cpText" data-x="in" data-k="cprog.text" rows="3" class="${INPUT} h-auto py-2" placeholder="For example: add BIN 523618 from 1 Dec 2026.">${esc(f.text)}</textarea>`, 'Name each BIN to add or remove and the date.', f.err)}</div></div>
    <div class="flex gap-3"><button type="submit" class="${BTN_PRI}">Send to Lune</button><button type="button" data-x="cpcancel" class="${BTN_OUT}">Cancel</button></div></form>`;
  const sent = f.sent.length ? table(['Request', 'Card programme', 'Change', 'Status'], f.sent.map((r) => ({ cells: [`<span class="font-mono text-xs">${r.id}</span>`, esc(r.prog), `<span class="block whitespace-normal">${esc(r.text)}</span>`, badge('Sent to Lune', 'info')] }))) : '';
  return `<style>div:has(> div > table > tbody#cards-body){flex-shrink:0}</style><div class="mt-6">` + card('Card Programmes', '', tagB('CL-3.13'),
    table(['Card programme', 'Card products (BIN)', 'Cardholders'], rows, [2]) + sent + form, true) + `</div>`;
};
/* Affiliate Manager (CL-3.1, OM-1.1, OM-4.1, OM-4.10, OM-7.1, OM-2.6, OM-11.5, OM-2.1).
   Its own sidebar page beside CLO Manager, because the networks supply hundreds of campaigns (product lead, 13 Nov 2026).
   It mirrors the split Pulse Admin already has between CLO Campaign Requests and the Affiliate Ledger.
   The name matches the Affiliate Ledger in Pulse Admin, so one term covers one concept (product lead, 13 Nov 2026).
   Affiliate campaigns carry no review status. The bank turns each one on or off, or a whole filtered set at once.
   Lune generates the tracking link and sub-ID (deck review, 13 Nov 2026).
   Rows AL-301 to AL-303 stay first and equal the Nova Bank rows in Pulse Admin, Affiliate Ledger (src/pulse-admin.src.html AFF).
   The ledger holds affiliate networks only. Mimojo and LUX Rewards source card-linked merchants, so they are not here. */
const LOGO_DEV = (d) => `https://img.logo.dev/${d}?token=pk_PCfI5A2ISc2tZmQNIql7Ww&size=128&format=png&retina=true`;
const LOGO_SRC = (d) => (window.__LOGOS__ || {})[LOGO_DEV(d)] || LOGO_DEV(d);
/* Merchants already in this prototype. No new brand competes with them. */
const AFF_MERCH = [
  { m: 'Sharaf DG', d: 'sharafdg.com', cat: 'Electronics' },
  { m: 'Samsung', d: 'samsung.com', cat: 'Electronics' },
  { m: 'H&M', d: 'hm.com', cat: 'Fashion' },
  { m: 'NiceOne', d: 'niceonesa.com', cat: 'Beauty' },
  { m: 'Grandiose', d: 'grandiose.ae', cat: 'Groceries' },
  { m: 'Jones the Grocer', d: 'jonesthegrocer.com', cat: 'Groceries' },
  { m: 'Cafe Rider', d: 'caferider.com', cat: 'Food delivery' },
  { m: 'Chowking', d: 'chowking.ph', cat: 'Food delivery' },
  { m: 'Krush Burger', d: 'krushburger.com', cat: 'Food delivery' },
  { m: 'Coffee Planet', d: 'coffeeplanet.com', cat: 'Coffee' },
  { m: 'Gloria Jean’s', d: 'gloriajeanscoffees.com', cat: 'Coffee' },
  { m: 'Booking.com', d: 'booking.com', cat: 'Travel' },
  { m: 'Flynas', d: 'flynas.com', cat: 'Travel', names: ['Flight Bookings', 'Seat Upgrades', 'Extra Baggage Offer', 'Last Minute Flights'] },
  { m: 'Prime Video', d: 'primevideo.com', cat: 'Streaming' },
  { m: 'WashOn', d: 'washon.ae', cat: 'Car care' }];
const AFF_CATS = [...new Set(AFF_MERCH.map((x) => x.cat))].sort();
const AFF_BY_CAT = {
  Electronics: ['Laptops And Tablets', 'Large Appliances', 'Smartphone Deals', 'Audio And Wearables'],
  Fashion: ['Womenswear Sale', 'Menswear Sale', 'Kidswear Offer', 'Footwear Deals'],
  Beauty: ['Skincare Offer', 'Fragrance Deals', 'Make-up Sale', 'Hair Care Offer'],
  Groceries: ['Weekly Food Shop', 'Fresh Produce Offer', 'Pantry Staples', 'Household Essentials'],
  'Food delivery': ['Lunch Delivery Offer', 'Family Meal Deal', 'Late Night Delivery', 'First Delivery Order'],
  Coffee: ['Coffee Beans Offer', 'Subscription Offer', 'Brewing Kit Deal', 'Iced Drinks Offer'],
  Travel: ['Hotel Bookings', 'Apartment Stays', 'Holiday Packages', 'Last Minute Deals'],
  Streaming: ['Annual Plan Offer', 'Channel Add-on Offer', 'New Subscriber Offer', 'Film Rental Offer'],
  'Car care': ['Full Valet Offer', 'Monthly Wash Plan', 'Interior Clean Offer', 'Express Wash Deal'] };
const AFF_GEN = ['Autumn Sale', 'New Customer Offer', 'App Only Deal', 'Weekend Flash Sale', 'Seasonal Promotion',
  'Members Offer', 'Student Discount', 'Mid Month Promotion', 'Loyalty Week', 'Payday Offer',
  'White Friday', 'New Year Sale', 'Limited Time Offer', 'Bundle Deal', 'First Order Discount', 'Online Exclusive'];
/* Fixed seed, so every reload shows the same 200 campaigns. */
const affRnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const AFF_TOTAL = 200;
const affBuild = () => {
  const r = affRnd(20261113), day = 864e5, t0 = Date.UTC(2026, 10, 12);
  const out = [
    { m: 'Sharaf DG', d: 'sharafdg.com', name: 'Electronics Online', net: 'Admitad', how: 'link', pct: 6, prog: 'Nova Rewards', on: true, cat: 'Electronics', ts: t0 - 3 * day },
    { m: 'H&M', d: 'hm.com', name: '15% Off With Code', net: 'Admitad', how: 'code', pct: 15, prog: 'Nova Rewards', on: true, cat: 'Fashion', ts: t0 - 9 * day },
    { m: 'NiceOne', d: 'niceonesa.com', name: '10% Off With Code', net: 'TakeAds', how: 'code', pct: 10, prog: 'Nova Rewards', on: false, cat: 'Beauty', ts: t0 - 16 * day }];
  const pools = AFF_MERCH.map((x) => ({ x, names: (x.names || AFF_BY_CAT[x.cat]).concat(AFF_GEN) }));
  let i = 0;
  while (out.length < AFF_TOTAL) {
    const p = pools[i % pools.length], name = p.names[Math.floor(i / pools.length)];
    i++;
    if (!name || out.some((a) => a.m === p.x.m && a.name === name)) continue;
    const code = r() < 0.4;
    out.push({ m: p.x.m, d: p.x.d, name, cat: p.x.cat,
      net: r() < 0.62 ? 'Admitad' : 'TakeAds', how: code ? 'code' : 'link',
      pct: code ? [10, 12, 15, 20, 25][Math.floor(r() * 5)] : [3, 4, 5, 6, 7, 8, 10, 12][Math.floor(r() * 8)],
      prog: 'Nova Rewards',
      on: r() < 0.28, ts: t0 - Math.floor(r() * 150 + 2) * day });
  }
  return out.map((a, n) => ({ ...a, id: 'AL-' + (301 + n), reward: a.how === 'code' ? `${a.pct}% off with code` : `${a.pct}% cashback` }));
};
S.aff = affBuild();
S.affq = { q: '', net: '', cat: '', st: '', sort: 'new', page: 1, ask: '' };
const AFF_PER = 25;
const SW = (on, attrs) => `<button type="button" role="switch" aria-checked="${on}" ${attrs} class="inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${on ? 'bg-primary-500' : 'bg-grey-40'}"><span class="block size-4 rounded-full bg-white shadow-2xs transition-transform ${on ? 'translate-x-4' : 'translate-x-0'}"></span></button>`;
const affDate = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const affSorts = [['new', 'Newest first'], ['merchant', 'Merchant A to Z'], ['reward', 'Highest reward']];
const affFiltered = () => {
  const f = S.affq, q = f.q.trim().toLowerCase();
  const rows = S.aff.filter((a) => (!q || (a.m + ' ' + a.name).toLowerCase().includes(q))
    && (!f.net || a.net === f.net) && (!f.cat || a.cat === f.cat)
    && (!f.st || (f.st === 'on') === !!a.on));
  const by = { merchant: (a, b) => (a.m + ' ' + a.name).localeCompare(b.m + ' ' + b.name), reward: (a, b) => b.pct - a.pct || a.m.localeCompare(b.m), new: (a, b) => b.ts - a.ts };
  return rows.sort(by[f.sort] || by.new);
};
const affActive = () => { const f = S.affq; return !!(f.q.trim() || f.net || f.cat || f.st); };
const affScope = () => {
  const f = S.affq, parts = [];
  if (f.net) parts.push(`network ${f.net}`);
  if (f.cat) parts.push(`category ${f.cat}`);
  if (f.st) parts.push(`state ${f.st === 'on' ? 'On' : 'Off'}`);
  if (f.q.trim()) parts.push(`search "${f.q.trim()}"`);
  return parts.length ? 'Filters now: ' + parts.join(', ') + '.' : 'No filters. This is every affiliate campaign.';
};
const affiliatePage = () => {
  const f = S.affq, rows = affFiltered(), total = rows.length;
  const onAll = S.aff.filter((a) => a.on).length, onHere = rows.filter((a) => a.on).length;
  const pages = Math.max(1, Math.ceil(total / AFF_PER));
  if (f.page > pages) f.page = pages;
  const from = (f.page - 1) * AFF_PER, page = rows.slice(from, from + AFF_PER);
  const pgBtn = (to, label, dis) => `<button type="button" data-x="affpg" data-v="${to}" class="${BTN_OUT} h-9 px-3"${dis ? ' disabled' : ''}>${label}</button>`;
  const controls = `<div class="flex flex-wrap items-end gap-3 px-6" data-req="OM-2.6">
    <div style="min-width:18rem">${field('affQ', 'Search merchant or campaign', `<input id="affQ" data-x="in" data-k="affq.q" class="${INPUT}" value="${esc(f.q)}" autocomplete="off" enterkeyhint="search" placeholder="Merchant or campaign name">`)}</div>
    <div class="w-44">${field('affq.net', 'Network', select('affq.net', [['', 'All networks'], ['Admitad', 'Admitad'], ['TakeAds', 'TakeAds']], f.net))}</div>
    <div class="w-48">${field('affq.cat', 'Category', select('affq.cat', [['', 'All categories']].concat(AFF_CATS.map((c) => [c, c])), f.cat))}</div>
    <div class="w-40">${field('affq.st', 'State', select('affq.st', [['', 'On and off'], ['on', 'On'], ['off', 'Off']], f.st))}</div>
    <div class="w-48">${field('affq.sort', 'Sort', select('affq.sort', affSorts, f.sort))}</div>
    ${affActive() ? `<div class="pb-0.5"><button type="button" data-x="affclear" class="${BTN_OUT} h-9 px-3">Clear filters</button></div>` : ''}
  </div>`;
  const bulk = `<div class="flex flex-wrap items-center justify-between gap-3 border-t border-grey-20 px-6 pt-4" data-req="OM-11.5">
    <p class="text-sm font-medium text-grey-600">${nf(total)} campaign${total === 1 ? '' : 's'} match. ${nf(onHere)} of them are on.</p>
    <div class="flex flex-wrap items-center gap-2">${tagB('OM-11.5')}
      <button type="button" data-x="affbulk" data-v="on" class="${BTN_OUT} h-9 px-3"${total ? '' : ' disabled'}>Turn on all ${nf(total)}</button>
      <button type="button" data-x="affbulk" data-v="off" class="${BTN_OUT} h-9 px-3"${total ? '' : ' disabled'}>Turn off all ${nf(total)}</button></div>
  </div>`;
  const ask = f.ask ? (() => {
    const want = f.ask === 'on', chg = rows.filter((a) => !!a.on !== want).length;
    return `<div class="mx-6 flex flex-col gap-3 rounded-xl border border-warning-200 px-5 py-4" style="background:#fcf1ea66" role="alertdialog" aria-label="Confirm bulk change">
      <p class="text-sm font-bold text-grey-900">Turn ${want ? 'on' : 'off'} ${nf(total)} affiliate campaign${total === 1 ? '' : 's'}?</p>
      <p class="text-sm font-medium text-grey-600">This applies only to the ${nf(total)} campaign${total === 1 ? '' : 's'} that match your filters now. ${esc(affScope())}</p>
      <p class="text-sm font-medium text-grey-600">${nf(chg)} change. ${nf(total - chg)} are already ${want ? 'on' : 'off'}. ${want ? 'Customers see them in your app.' : 'Customers no longer see them.'}</p>
      <div class="flex flex-wrap gap-3"><button type="button" data-x="affbulkok" class="${BTN_PRI}">Turn ${want ? 'on' : 'off'} ${nf(total)} campaign${total === 1 ? '' : 's'}</button><button type="button" data-x="affbulkno" class="${BTN_OUT}">Cancel</button></div></div>`;
  })() : '';
  const body = page.map((a) => ({ attr: `data-req="CL-3.1"`, cells: [
    `<div class="flex items-center gap-3"><div class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-grey-40 bg-white"><img src="${LOGO_SRC(a.d)}" alt="${esc(a.m)}" class="size-full"></div><span class="text-sm font-semibold text-grey-600">${esc(a.m)} · ${esc(a.name)}</span></div>`,
    badge(a.net, 'info'),
    `<span data-req="${a.how === 'code' ? 'OM-1.1 OM-4.10' : 'OM-4.1'}">${a.how === 'code' ? 'Promo code' : 'Tracking link'}${a.link ? '<span class="block text-xs font-medium text-primary-500">Network link live</span>' : ''}</span>`,
    esc(a.reward), badge(a.prog, 'out', 'OM-2.1'), affDate(a.ts),
    `<div class="flex items-center justify-end gap-2"><span class="text-xs font-semibold ${a.on ? 'text-primary-500' : 'text-grey-100'}">${a.on ? 'On' : 'Off'}</span>${SW(a.on, `data-x="affsw" data-v="${a.id}" aria-label="${esc(a.m + ' ' + a.name)}"`)}</div>`] }));
  const empty = `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">No affiliate campaign matches</p><p class="text-sm font-medium text-grey-200">Change the search or the filters.</p></div>`;
  const foot = `<div class="border-grey-20 flex flex-wrap items-center justify-between gap-3 border-t bg-white px-4 py-2" data-req="OM-2.6">
    <div class="flex items-center gap-3 whitespace-nowrap"><span class="text-primary-500 text-xs leading-4.5 font-bold tracking-tight uppercase">Affiliate campaigns</span><span id="aff-count" class="text-primary-300 text-sm leading-5.25 font-semibold">${total ? nf(from + 1) + ' to ' + nf(from + page.length) : '0'} of ${nf(total)} matching · ${nf(S.aff.length)} in total</span></div>
    <div class="flex items-center gap-2">${pgBtn(f.page - 1, 'Previous', f.page <= 1)}<span class="text-sm font-semibold text-grey-600">Page ${nf(f.page)} of ${nf(pages)}</span>${pgBtn(f.page + 1, 'Next', f.page >= pages)}</div></div>`;
  const panel = card('Affiliate campaigns', '', tagB('CL-3.1 OM-1.1 OM-7.1 OM-2.6'),
    controls + bulk + ask + (total ? table(['Merchant · Campaign', 'Network', 'Type', 'Reward', 'Programme', 'Added', 'On for your customers'], body, [6]) : empty) + foot, false);
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Affiliate Manager', `${nf(onAll)} of ${nf(S.aff.length)} affiliate campaigns are on for your customers.`, legend())}${panel}</div>`;
};

/* ---------- Page: Affiliate Analytics ----------
   Affiliate results only. Campaign Analytics stays CLO only (Dennis, 11 Dec 2026).
   Two tabs, a filter box and a table with a Total row. By Campaign follows Admitad's On Programs report, Orders its On Actions report.
   By Date, By SubID and By Promo Code were removed (Dennis, 14 Dec 2026): the Type filter covers promo codes and a bank does not read SubIDs.
   Order statuses and holds follow the networks: On hold for 30 days (travel 60), then Confirmed or Declined.
   The SubID on each tracking link carries the customer reference. Customer reward = order amount x the campaign reward percent.
   All figures are sample data, fixed by seed, so a reload shows the same numbers. */
S.aan = { tab: 'camp', range: '90d', camp: '', net: '', how: '', st: '', by: 'day', sort: '', page: 1 };
const AAN_PER = 25, AAN_DAY = 864e5;
const AAN_TABS = [['camp', 'By Campaign'], ['orders', 'Orders']];
const AAN_RANGES = [['today', 'Today'], ['yday', 'Yesterday'], ['7d', 'Last 7 days'], ['month', 'This month'], ['lmonth', 'Last month'], ['30d', 'Last 30 days'], ['90d', 'Last 90 days'], ['year', 'This year']];
const AAN_BASKET = { Electronics: [600, 3400], Fashion: [150, 650], Beauty: [90, 420], Groceries: [140, 520], 'Food delivery': [45, 160], Coffee: [55, 300], Travel: [700, 4200], Streaming: [25, 90], 'Car care': [50, 260] };
const AAN_ST = { Confirmed: 'ok', 'On hold': 'warn', Declined: 'bad' };
const aanFx = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
const aanMix = (a, b, c = 0, d = 0) => aanFx(aanFx(aanFx(aanFx(a ^ 0x9e3779b9) + b) + c) + d) / 4294967296;
const aanId = (a) => [...String(a.id) + a.m + a.name].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
const aanToday = () => { const t = new Date(); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / AAN_DAY); };
const aanSpan = (r) => {
  const T = aanToday(), d = new Date(T * AAN_DAY), y = d.getUTCFullYear(), m = d.getUTCMonth(), dom = d.getUTCDate();
  const doy = T - Date.UTC(y, 0, 1) / AAN_DAY + 1, prev = (Date.UTC(y, m, 1) - Date.UTC(y, m - 1, 1)) / AAN_DAY;
  return ({ today: [T, T], yday: [T - 1, T - 1], '7d': [T - 6, T], month: [T - dom + 1, T], lmonth: [T - dom - prev + 1, T - dom], '30d': [T - 29, T], '90d': [T - 89, T], year: [T - doy + 1, T] })[r] || [T - 29, T];
};
const aanD = (D) => new Date(D * AAN_DAY).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const aanT = (ms) => aanD(Math.floor(ms / AAN_DAY)) + ' ' + new Date(ms).toISOString().slice(11, 16);
const aanCode = (a) => a.m.replace(/[^A-Za-z]/g, '').slice(0, 6).toUpperCase() + a.pct + 'NB';
const aanBlank = (k) => ({ k, views: 0, clicks: 0, orders: 0, amt: 0, reward: 0, Declined: 0, 'On hold': 0, Confirmed: 0 });
const aanCamps = () => { const f = S.aan; return S.aff.filter((a) => (!f.camp || a.id === f.camp) && (!f.net || a.net === f.net) && (!f.how || a.how === f.how)); };
const aanDay = (k, D) => {
  const V = 20 + Math.floor(aanMix(k, 1) * 160), ctr = 0.04 + aanMix(k, 2) * 0.1, cr = 0.03 + aanMix(k, 3) * 0.07;
  const views = Math.round(V * (0.55 + 0.9 * aanMix(k, D, 11))), clicks = Math.round(views * ctr * (0.7 + 0.6 * aanMix(k, D, 12))), e = clicks * cr;
  return { views, clicks, n: Math.floor(e) + (aanMix(k, D, 13) < e % 1 ? 1 : 0) };
};
const aanOrder = (a, k, D, j, T) => {
  const [lo, hi] = AAN_BASKET[a.cat] || [100, 500], amt = Math.round((lo + (hi - lo) * aanMix(k, D, j, 21)) * 100) / 100;
  const hold = a.cat === 'Travel' ? 60 : 30, st = T - D < hold ? 'On hold' : aanMix(k, D, j, 22) < 0.12 ? 'Declined' : 'Confirmed';
  const at = D * AAN_DAY + Math.floor((8 + aanMix(k, D, j, 23) * 15) * 3600e3), click = at - Math.floor((2 + aanMix(k, D, j, 24) * 240) * 60e3);
  const cust = 'CUS-' + Math.floor(aanMix(Math.floor(aanMix(k, D, j, 25) * 480), 7) * 16777215).toString(16).toUpperCase().padStart(6, '0');
  return { a, at, click, amt, reward: Math.round(amt * a.pct) / 100, st, cust, id: String(1340000000 + Math.floor(aanMix(k, D, j, 26) * 9999999)), code: a.how === 'code' ? (a.code || aanCode(a)) : '' };
};
let aanMemo = { key: '', v: null };
const aanData = () => {
  const f = S.aan, [D0, D1] = aanSpan(f.range), T = aanToday(), list = aanCamps(), now = Date.now() - new Date().getTimezoneOffset() * 6e4;
  const key = [D0, D1, Math.floor(now / 36e5), f.camp, f.net, f.how, list.map((a) => a.id).join(',')].join('|');
  if (aanMemo.key === key) return aanMemo.v;
  const byCamp = [], byDay = new Map(), orders = [];
  list.forEach((a) => {
    const k = aanId(a), c = { ...aanBlank(a.id), a }; byCamp.push(c);
    for (let D = D0; D <= D1; D++) {
      const d = aanDay(k, D); let day = byDay.get(D); if (!day) byDay.set(D, (day = aanBlank(D)));
      c.views += d.views; c.clicks += d.clicks; day.views += d.views; day.clicks += d.clicks;
      for (let j = 0; j < d.n; j++) { const o = aanOrder(a, k, D, j, T); if (o.at > now) continue; orders.push(o); [c, day].forEach((x) => { x.orders++; x.amt += o.amt; x.reward += o.reward; x[o.st] += o.reward; }); }
    }
  });
  aanMemo = { key, v: { byCamp, byDay: [...byDay.values()], orders } };
  return aanMemo.v;
};
const aanBy = (orders, key, base) => { const m = new Map(); orders.forEach((o) => { const k = key(o); let r = m.get(k); if (!r) m.set(k, (r = { ...aanBlank(k), ...base(o) })); r.orders++; r.amt += o.amt; r.reward += o.reward; r[o.st] += o.reward; }); return [...m.values()]; };
const aanSum = (rows) => rows.reduce((t, r) => { ['views', 'clicks', 'orders', 'amt', 'reward', 'Declined', 'On hold', 'Confirmed'].forEach((k) => { t[k] += r[k] || 0; }); return t; }, aanBlank(''));
const aanCol = (k, h, f, o = {}) => ({ k, h, f, v: o.v || ((r) => r[k]), num: !!o.num, sum: !!o.sum, g: o.g || '' });
const aanMoney = (k, h, g) => aanCol(k, h, (r) => aed(r[k] || 0), { num: 1, sum: 1, g });
const aanRate = (k, h, n, d) => aanCol(k, h, (r) => (r[d] ? (r[n] / r[d] * 100).toFixed(2) + '%' : '–'), { v: (r) => (r[d] ? r[n] / r[d] : 0), num: 1, sum: 1 });
const aanName = (a) => `<div class="flex items-center gap-3"><div class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-grey-40 bg-white"><img src="${LOGO_SRC(a.d)}" alt="" class="size-full"></div><span class="text-sm font-semibold text-grey-600">${esc(a.m)} · ${esc(a.name)}</span></div>`;
const AAN_ORD = [aanCol('orders', 'Orders', (r) => nf(r.orders), { num: 1, sum: 1 }), aanMoney('amt', 'Order amount'),
  aanMoney('Declined', 'Declined', 'Customer reward'), aanMoney('On hold', 'On hold', 'Customer reward'), aanMoney('Confirmed', 'Confirmed', 'Customer reward')];
const AAN_MET = [aanCol('views', 'Views', (r) => nf(r.views), { num: 1, sum: 1 }), aanCol('clicks', 'Clicks', (r) => nf(r.clicks), { num: 1, sum: 1 }),
  aanRate('ctr', 'CTR', 'clicks', 'views'), aanRate('cr', 'Conversion rate', 'orders', 'clicks')].concat(AAN_ORD);
const AAN_CAMP = aanCol('name', 'Merchant · Campaign', (r) => aanName(r.a), { v: (r) => r.a.m + ' · ' + r.a.name });
const aanView = () => {
  const f = S.aan, d = aanData();
  if (f.tab === 'orders') return { def: 'at:desc', sub: '', rows: f.st ? d.orders.filter((o) => o.st === f.st) : d.orders,
    cols: [aanCol('at', 'Order time', (o) => aanT(o.at)), AAN_CAMP, aanCol('id', 'Order ID', (o) => o.id), aanCol('click', 'Click time', (o) => aanT(o.click)),
      aanCol('how', 'Type', (o) => (o.a.how === 'code' ? 'Promo code' : 'Tracking link'), { v: (o) => o.a.how }), aanMoney('amt', 'Order amount'),
      aanCol('st', 'Status', (o) => badge(o.st, AAN_ST[o.st])), aanMoney('reward', 'Customer reward'), aanCol('cust', 'Customer', (o) => o.cust), aanCol('code', 'Promo code', (o) => o.code || '–')] };
  return { def: 'orders:desc', sub: '', rows: d.byCamp.filter((r) => r.views || r.orders), cols: [AAN_CAMP, aanCol('net', 'Network', (r) => badge(r.a.net, 'info'), { v: (r) => r.a.net })].concat(AAN_MET) };
};
const aanSorted = (V) => {
  const [sk, sd] = (S.aan.sort || V.def).split(':'), col = V.cols.find((c) => c.k === sk) || V.cols[0];
  return { sk, sd, rows: [...V.rows].sort((x, y) => { const a = col.v(x), b = col.v(y), c = typeof a === 'string' ? a.localeCompare(b) : a - b; return sd === 'asc' ? c : -c; }) };
};
const aanTable = (cols, rows, tot, sk, sd) => {
  const grouped = cols.some((c) => c.g);
  const th = (c, span) => `<th class="${TH}${c.num ? ' text-right' : ''}"${span ? ' rowspan="2"' : ''}${c.k === sk ? ` aria-sort="${sd === 'asc' ? 'ascending' : 'descending'}"` : ''}><button type="button" data-x="aansort" data-v="${c.k}" class="cursor-pointer uppercase hover:text-grey-700">${c.h}${c.k === sk ? (sd === 'asc' ? ' ↑' : ' ↓') : ''}</button></th>`;
  let top = '', i = 0;
  while (i < cols.length) {
    const c = cols[i];
    if (!c.g) { top += th(c, grouped); i++; continue; }
    let n = 0; while (cols[i + n] && cols[i + n].g === c.g) n++;
    top += `<th colspan="${n}" class="${TH} text-center border-b border-grey-20">${c.g}</th>`; i += n;
  }
  const sub = grouped ? `<tr>${cols.filter((c) => c.g).map((c) => th(c, false)).join('')}</tr>` : '';
  const body = rows.map((r) => `<tr class="border-b border-grey-20 transition-colors hover:bg-primary-10">${cols.map((c) => `<td class="${TD}${c.num ? ' text-right' : ''}">${c.f(r)}</td>`).join('')}</tr>`).join('');
  const total = `<tr class="bg-grey-10">${cols.map((c, n) => `<td class="${TD}${c.num ? ' text-right' : ''} font-bold text-grey-900">${n === 0 ? 'Total' : c.sum ? c.f(tot) : ''}</td>`).join('')}</tr>`;
  return `<div class="w-full overflow-x-auto"><table class="w-full caption-bottom text-sm" id="aan-table"><thead><tr>${top}</tr>${sub}</thead><tbody>${body}${total}</tbody></table></div>`;
};
const aanCsv = () => {
  const V = aanView(), { rows } = aanSorted(V), tx = document.createElement('textarea');
  const txt = (h) => { tx.innerHTML = String(h).replace(/<[^>]+>/g, ''); return tx.value.replace(/ /g, ' '); };
  const q = (s) => (/[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
  const lines = [V.cols.map((c) => q((c.g ? c.g + ' ' : '') + c.h))].concat(rows.map((r) => V.cols.map((c) => q(txt(c.f(r))))));
  const url = URL.createObjectURL(new Blob([lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' })), el = document.createElement('a');
  el.href = url; el.download = `affiliate-${S.aan.tab}-${S.aan.range}.csv`; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(`Export started. ${nf(rows.length)} rows go to your downloads.`);
};
const affAnalytics = () => {
  const f = S.aan; if (!AAN_TABS.some((t) => t[0] === f.tab)) f.tab = 'camp';
  const [D0, D1] = aanSpan(f.range), V = aanView(), { sk, sd, rows } = aanSorted(V), tot = aanSum(V.rows), total = rows.length;
  const pages = Math.max(1, Math.ceil(total / AAN_PER)); if (f.page > pages) f.page = pages;
  const from = (f.page - 1) * AAN_PER, page = rows.slice(from, from + AAN_PER);
  const opt = (k, label, list, w) => `<div style="width:${w}">${field('aan.' + k, label, select('aan.' + k, list, f[k]))}</div>`;
  const dirty = f.range !== '90d' || f.camp || f.net || f.how || f.st;
  const box = `<div class="mx-6 flex flex-col gap-3 rounded-xl bg-grey-10 px-4 py-4">
    <div class="flex flex-wrap items-end gap-3">${opt('range', 'Date range', AAN_RANGES, '12rem')}<p class="pb-2 text-sm font-semibold text-grey-600">${aanD(D0)}${D1 !== D0 ? ' to ' + aanD(D1) : ''}</p></div>
    <div class="flex flex-wrap items-end gap-3">${opt('camp', 'Campaign', [['', 'All campaigns']].concat(S.aff.map((a) => [a.id, a.m + ' · ' + a.name])), '20rem')}${opt('net', 'Network', [['', 'All networks'], ['Admitad', 'Admitad'], ['TakeAds', 'TakeAds']], '11rem')}${opt('how', 'Type', [['', 'Links and promo codes'], ['link', 'Tracking link'], ['code', 'Promo code']], '13rem')}${f.tab === 'orders' ? opt('st', 'Status', [['', 'All statuses'], ['On hold', 'On hold'], ['Confirmed', 'Confirmed'], ['Declined', 'Declined']], '11rem') : ''}${dirty ? `<div class="pb-0.5"><button type="button" data-x="aanclear" class="${BTN_OUT} h-9 px-3">Reset filter</button></div>` : ''}</div></div>`;
  const empty = `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">No affiliate results in this period</p><p class="text-sm font-medium text-grey-200">Change the date range or the filters.</p></div>`;
  const pgBtn = (to, label, dis) => `<button type="button" data-x="aanpg" data-v="${to}" class="${BTN_OUT} h-9 px-3"${dis ? ' disabled' : ''}>${label}</button>`;
  const foot = `<div class="border-grey-20 flex flex-wrap items-center justify-between gap-3 border-t bg-white px-4 py-2"><span class="text-primary-300 text-sm font-semibold">${total ? nf(from + 1) + ' to ' + nf(from + page.length) : '0'} of ${nf(total)} rows</span>${pages > 1 ? `<div class="flex items-center gap-2">${pgBtn(f.page - 1, 'Previous', f.page <= 1)}<span class="text-sm font-semibold text-grey-600">Page ${nf(f.page)} of ${nf(pages)}</span>${pgBtn(f.page + 1, 'Next', f.page >= pages)}</div>` : ''}</div>`;
  const title = (AAN_TABS.find((t) => t[0] === f.tab) || AAN_TABS[0])[1];
  const panel = card(title, V.sub, `<button type="button" class="${BTN_OUT}" data-x="aanexp"${total ? '' : ' disabled'}>${ic('ph:download-simple', 'size-4')} Export CSV</button>`,
    box + (total ? aanTable(V.cols, page, tot, sk, sd) : empty) + foot, false);
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Affiliate Analytics', '')}<div>${tabs(f.tab, AAN_TABS, 'aantab')}</div>${panel}</div>`;
};
/* Redemption Catalogue (RC-20, RC-21, RC-22, RC-24, RC-25, RC-28).
   A points programme has a redemption catalogue. Lune activates a supplier and a category for the
   programme in Pulse Admin, with the bank's approval. That is the commercial boundary.
   Within it the bank includes or excludes each item and ranks the included items (product lead, 13 Nov 2026).
   Suppliers match the Redemption Catalogue in Pulse Admin: Cosmo Points and YouGotaGift.
   Gift card items use merchants already in this prototype. Experiences and merchandise use generic names.
   A cashback programme has no catalogue, so the page says that instead of showing an empty table. */
const RC_ACTIVE = [
  { sup: 'YouGotaGift', cat: 'Gift cards', mkts: 'UAE, KSA', since: '21 Aug 2026' },
  { sup: 'Cosmo Points', cat: 'Experiences', mkts: 'UAE, KSA', since: '04 Sep 2026' }];
const RC_SUPS = ['Cosmo Points', 'YouGotaGift'];
const RC_CATS = ['Experiences', 'Gift cards'];
const RC_MKTS = [['UAE', 'AED', 'AE'], ['KSA', 'SAR', 'SA']];
/* One canonical catalogue. Pulse Admin holds the normalised item record and builds it from a fixed seed.
   The same logic and the same seed run here, so every item matches Pulse Admin item for item (13 Nov 2026).
   Lune has not activated Cosmo Points, Merchandise for Nova Rewards. No merchandise item reaches the bank. */
const MKTS = ['UAE', 'KSA'];
const RC_SUPN = { ygg: 'YouGotaGift', cosmo: 'Cosmo Points' };
const RC_ALL = (() => {
  let s = 20261113;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const pk = a => a[Math.floor(rnd() * a.length)];
  const FROMS = ['2026-01-01', '2026-02-01', '2026-03-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-09-01'];
  const mk2 = m => (m === 'KSA' ? 'SA' : 'AE');
  const code = t => t.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w.slice(0, 3).toUpperCase()).join('');
  const rows = [];
  let n = 7001;
  const add = (sup, sku, name, cat, mkt, val) => {
    const r = rnd(), av = r < 0.88 ? 'Available' : r < 0.95 ? 'Out of stock' : 'Suspended';
    rows.push({ id: 'ITM-' + n++, sup: sup, sku: sku, name: name, cat: cat, mkt: mkt, cur: mkt === 'KSA' ? 'SAR' : 'AED', val: val, pts: val * 100, av: av,
      from: pk(FROMS), to: av === 'Suspended' ? '2026-10-31' : pk(['2027-06-30', '2027-12-31', '2028-06-30']) });
  };
  /* Gift cards come from YouGotaGift. Each brand runs in both markets and in several denominations. */
  const GIFT = [['Carrefour', 'CRF'], ['Lulu', 'LUL'], ['Starbucks', 'SBX'], ['Namshi', 'NMS'], ['Noon', 'NOO'], ['Amazon', 'AMZ'],
    ['Subway', 'SUBW'], ['KFC', 'KFCX'], ['Spotify', 'SPTF'], ['Etihad', 'ETHD'], ['Expedia', 'EXPD']];
  GIFT.forEach(g => MKTS.forEach(mk => [25, 50, 100, 150, 200, 250, 500].forEach(v => {
    if (rnd() < 0.82) add('ygg', 'YGG-' + g[1] + '-' + mk2(mk), g[0] + ' gift card', 'Gift cards', mk, v);
  })));
  /* Experiences and merchandise come from Cosmo Points. The supplier names them, so no brand is used. */
  const EXP = [['Desert safari for two', 400], ['Spa day for one', 350], ['Theme park day pass', 300], ['Cinema tickets, two seats', 120],
    ['Hot air balloon ride', 950], ['Yacht cruise for four', 1200], ['City sightseeing tour', 180], ['Cooking class for two', 420],
    ['Scuba diving session', 550], ['Indoor skydiving flight', 390], ['Karting session for two', 260], ['Golf green fee', 480],
    ['Water park day pass', 320], ['Aquarium family ticket', 280], ['Fine dining for two', 650], ['Afternoon tea for two', 220],
    ['Desert camping night', 700], ['Kayaking tour for two', 240], ['Horse riding lesson', 300], ['Zip line adventure', 350],
    ['Escape room for four', 400], ['Bowling game for four', 160], ['Photography workshop', 450], ['Pottery class for one', 190],
    ['Helicopter city tour', 1500], ['Observation deck ticket', 170], ['Museum entry for two', 140], ['Paddle board session', 150],
    ['Rock climbing day pass', 130], ['Spa massage for two', 600], ['Private chef dinner', 1800], ['Sunset dinner cruise', 420],
    ['Trampoline park pass', 110], ['Ice rink session for two', 130], ['Virtual reality arcade pass', 150], ['Camel trekking tour', 280],
    ['Mountain hiking tour', 260], ['Jet ski rental, one hour', 450], ['Snorkelling trip for two', 380], ['Family picnic package', 330],
    ['Theatre show ticket', 250], ['Concert ticket, one seat', 350], ['Football match ticket', 200], ['Gym day pass', 90],
    ['Yoga class pack, five classes', 400], ['Skydiving tandem jump', 2200], ['Dune buggy ride', 700], ['Falconry experience', 520],
    ['Sailing lesson for two', 680], ['Cycling tour for two', 210], ['Perfume making workshop', 340], ['Chocolate tasting for two', 230],
    ['Barista course for one', 370], ['Painting class for two', 290], ['Drone flying lesson', 440], ['Fishing trip for two', 560],
    ['Hot stone therapy session', 410], ['Steam room and sauna pass', 160], ['Climbing wall course', 310], ['Stargazing night tour', 270],
    ['Dhow dinner for two', 390], ['Go karting grand prix', 480], ['Mini golf for four', 120], ['Archery session for two', 180],
    ['Surf lesson for one', 300]];
  EXP.forEach(x => MKTS.forEach(mk => { if (mk === 'UAE' || rnd() < 0.7) add('cosmo', 'CP-' + code(x[0]) + '-' + mk2(mk), x[0], 'Experiences', mk, x[1]); }));
  const MDS = [['Wireless earbuds', 450], ['Bluetooth speaker', 380], ['Noise cancelling headphones', 900], ['Smart watch', 1100],
    ['Fitness tracker', 420], ['Tablet stand', 120], ['Power bank, 20000 mAh', 260], ['Wireless charging pad', 150],
    ['Travel adapter set', 110], ['Cabin suitcase, 55 cm', 650], ['Cabin suitcase, 45 cm', 520], ['Weekend duffel bag', 340],
    ['Laptop backpack', 300], ['Leather wallet', 280], ['Sunglasses case set', 95], ['Coffee machine', 1200], ['Milk frother', 190],
    ['Electric kettle', 210], ['Air fryer', 740], ['Blender, one litre', 330], ['Rice cooker', 290], ['Cookware set, five pieces', 820],
    ['Knife block set', 460], ['Dinner set, twelve pieces', 540], ['Bed linen set, king', 620], ['Bed linen set, queen', 560],
    ['Bath towel set, six pieces', 310], ['Scented candle set', 180], ['Table lamp', 240], ['Air purifier', 980], ['Robot vacuum', 1600],
    ['Steam iron', 270], ['Hair dryer', 350], ['Electric shaver', 480], ['Electric toothbrush', 390], ['Skincare gift set', 420],
    ['Fragrance gift set', 530], ['Yoga mat', 160], ['Dumbbell set, 10 kg', 290], ['Resistance band set', 120],
    ['Football, size five', 130], ['Tennis racket', 410], ['Badminton set for two', 230], ['Camping tent, two person', 690],
    ['Cool box, 25 litre', 320], ['Picnic blanket', 110], ['Board game set', 200], ['Building blocks set', 250],
    ['Remote control car', 340], ['Plush toy bear', 95], ['Digital photo frame', 460], ['Instant camera', 580], ['Action camera', 1350],
    ['Tripod for phone', 140], ['Portable projector', 1450], ['Smart light bulb set', 280], ['Smart plug, pack of two', 170],
    ['Door sensor set', 220], ['Desk chair cushion', 190], ['Laptop cooling stand', 160], ['Mechanical keyboard', 520],
    ['Wireless mouse', 180], ['Monitor light bar', 300], ['Cable organiser set', 85], ['Water bottle, one litre', 110],
    ['Vacuum flask', 160], ['Lunch box set', 130], ['Chef apron set', 140], ['Herb garden kit', 170], ['Indoor plant pot set', 200],
    ['Wall clock', 230], ['Photo album', 120], ['Fountain pen', 350], ['Notebook set', 100], ['Desk organiser', 150],
    ['Umbrella, wind resistant', 125], ['Travel pillow set', 145], ['Packing cube set', 175], ['Luggage scale', 95],
    ['Beach towel set', 205], ['Sun lounger cover', 235], ['Barbecue tool set', 310], ['Garden chair, folding', 265],
    ['Toolbox set, 40 pieces', 430], ['First aid kit', 150], ['Car vacuum cleaner', 290], ['Dash camera', 620],
    ['Tyre inflator', 340], ['Car seat cover set', 380]];
  MDS.forEach(x => MKTS.forEach(mk => { if (mk === 'UAE' || rnd() < 0.7) add('cosmo', 'CP-' + code(x[0]) + '-' + mk2(mk), x[0], 'Merchandise', mk, x[1]); }));
  return rows;
})();
/* The same hash as Pulse Admin picks the excluded items, so both products start from one state. */
const RCH = (s) => { let v = 0; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) % 100000; return v; };
const rcBuild = () => {
  const live = RC_ACTIVE.map((a) => a.sup + '|' + a.cat);
  const out = RC_ALL.map((x) => Object.assign({}, x, { sup: RC_SUPN[x.sup] })).filter((x) => live.includes(x.sup + '|' + x.cat));
  let k = 0;
  out.forEach((x) => { x.on = RCH(x.id + x.sku) % 100 >= 18; x.rk = x.on ? ++k : 0; });
  return out;
};
S.rcItems = rcBuild();
S.rc = { pid: 'nova', tab: 'items' };
S.rco = { q: '', sup: '', st: '', page: 1 };
S.rcq = { q: '', sup: '', cat: '', mkt: '', st: '', sort: 'rank', page: 1, ask: '' };
const RC_PER = 25;
const rcIncluded = () => S.rcItems.filter((x) => x.on).sort((a, b) => a.rk - b.rk);
const rcReRank = () => rcIncluded().forEach((x, i) => { x.rk = i + 1; });
const rcMove = (id, dir) => {
  const L = rcIncluded(), i = L.findIndex((x) => x.id === id), j = i + (dir === 'up' ? -1 : 1);
  if (i < 0 || j < 0 || j >= L.length) return null;
  const t = L[i].rk; L[i].rk = L[j].rk; L[j].rk = t;
  return L[i];
};
const RC_SORTS = [['rank', 'Catalogue order'], ['name', 'Item A to Z'], ['ptsa', 'Points low to high'], ['ptsd', 'Points high to low'], ['sup', 'Supplier and category']];
const rcFiltered = () => {
  const f = S.rcq, q = f.q.trim().toLowerCase();
  const rows = S.rcItems.filter((x) => (!q || (x.name + ' ' + x.id + ' ' + x.sku).toLowerCase().includes(q))
    && (!f.sup || x.sup === f.sup) && (!f.cat || x.cat === f.cat) && (!f.mkt || x.mkt === f.mkt)
    && (!f.st || (f.st === 'in') === !!x.on));
  const nm = (a, b) => a.name.localeCompare(b.name) || a.val - b.val || a.mkt.localeCompare(b.mkt);
  const by = { rank: (a, b) => (!!a.on === !!b.on ? (a.on ? a.rk - b.rk : nm(a, b)) : a.on ? -1 : 1),
    name: nm, ptsa: (a, b) => a.pts - b.pts || nm(a, b), ptsd: (a, b) => b.pts - a.pts || nm(a, b),
    sup: (a, b) => a.sup.localeCompare(b.sup) || a.cat.localeCompare(b.cat) || nm(a, b) };
  return rows.sort(by[f.sort] || by.rank);
};
const rcActiveF = () => { const f = S.rcq; return !!(f.q.trim() || f.sup || f.cat || f.mkt || f.st); };
const rcScope = () => {
  const f = S.rcq, parts = [];
  if (f.sup) parts.push('supplier ' + f.sup);
  if (f.cat) parts.push('category ' + f.cat);
  if (f.mkt) parts.push('market ' + f.mkt);
  if (f.st) parts.push('state ' + (f.st === 'in' ? 'Included' : 'Excluded'));
  if (f.q.trim()) parts.push('search "' + f.q.trim() + '"');
  return parts.length ? 'Filters now: ' + parts.join(', ') + '.' : 'No filters. This is every item in the catalogue.';
};
const RC_AV = { Available: 'ok', 'Out of stock': 'warn', Suspended: 'out' };
const rcContext = () => card('Active suppliers and categories', '', tagB('RC-20'),
  table(['Supplier', 'Category', 'Markets', 'Active since'], RC_ACTIVE.map((a) => ({ cells: [badge(a.sup, 'info'), esc(a.cat), `<span data-req="RC-24">${esc(a.mkts)}</span>`, a.since] }))), false);
/* Redemption orders: every order the wallet placed, Cosmo Points transfers (TECH-10886) and YouGotaGift cards (015).
   The pulse-store block loads them from the cosmo function into window.__LH_RC_ORDERS, the same list Pulse Admin shows. */
const RCO_UNIT = { etihad: 'Etihad Guest Miles', airarabia: 'Airewards points', qatar: 'Avios', turkish: 'Miles&Smiles miles', flynas: 'SMILE points', accor: 'Reward points', ihg: 'IHG points' };
const RCO_ST = { pending: ['Placed', 'info'], submitting: ['Reserved', 'warn'], unknown: ['Reserved', 'warn'], completed: ['Fulfilled', 'ok'], failed: ['Failed', 'bad'] };
const rcoItem = (o) => {
  if (o.supplier === 'yougotagift') {
    const off = window.PulseStore && window.PulseStore.state && window.PulseStore.state.offerById[o.cosmo_program_id];
    return `${off && off.brand ? off.brand.name : o.partner_key} gift card · AED ${nf(o.destination_points)}`;
  }
  return `${o.partner_name || o.partner_key} · ${nf(o.destination_points)} ${RCO_UNIT[o.partner_key] || 'points'}`;
};
const rcoRows = () => {
  const f = S.rco, q = f.q.trim().toLowerCase();
  return (window.__LH_RC_ORDERS || []).filter((o) => (!f.sup || o.supplier === f.sup) && (!f.st || (RCO_ST[o.status] || [''])[0] === f.st)
    && (!q || [o.reference_number, o.customer_ref, o.cosmo_transaction_id].some((v) => String(v || '').toLowerCase().includes(q))));
};
const rcoPanel = () => {   // the same view as Pulse Admin -> Redemption Catalogue -> Orders
  const all = window.__LH_RC_ORDERS, f = S.rco;
  if (!all) return card('Redemption Orders', '', '', `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">Loading orders</p></div>`, false);
  const rows = rcoRows(), per = 12, pages = Math.max(1, Math.ceil(rows.length / per));
  if (f.page > pages) f.page = pages;
  const from = (f.page - 1) * per, page = rows.slice(from, from + per);
  const cnt = (st) => rows.filter((o) => (RCO_ST[o.status] || [''])[0] === st).length;
  const k = KPIS([kpi('Orders', 'ph:receipt', nf(rows.length), 'Matching the filters'), kpi('Fulfilled', 'ph:check-circle', nf(cnt('Fulfilled')), 'The customer has the reward'),
    kpi('In Progress', 'ph:hourglass', nf(cnt('Placed') + cnt('Reserved')), 'Placed or reserved'),
    kpi('Points Debited', 'ph:coins', nf(rows.filter((o) => o.status !== 'failed').reduce((t, o) => t + o.debit_points, 0)), 'Orders that still hold a debit')]);
  const controls = `<div class="flex flex-wrap items-end gap-3 px-6">
    <div style="min-width:22rem;flex:1 1 22rem">${field('rcoQ', 'Search', `<input id="rcoQ" data-x="in" data-k="rco.q" class="${INPUT}" value="${esc(f.q)}" autocomplete="off" enterkeyhint="search" placeholder="Search customer, order reference or reward reference">`)}</div>
    <div class="w-48">${field('rco.sup', 'Supplier', select('rco.sup', [['', 'All'], ['cosmo', 'Cosmo Points'], ['yougotagift', 'YouGotaGift']], f.sup))}</div>
    <div class="w-40">${field('rco.st', 'State', select('rco.st', [['', 'All'], ['Placed', 'Placed'], ['Reserved', 'Reserved'], ['Fulfilled', 'Fulfilled'], ['Failed', 'Failed']], f.st))}</div>
    <div class="pb-0.5"><button type="button" data-x="rcoclear" class="${BTN_OUT} h-9 px-3">Reset filters</button></div></div>`;
  const sku = (o) => {
    if (o.supplier !== 'yougotagift') return o.cosmo_program_id;
    const name = rcoItem(o).split(' · ')[0].toLowerCase(), it = (S.rcItems || []).find((x) => x.sup === 'YouGotaGift' && x.cur === 'AED' && x.val === +o.destination_points && x.name.toLowerCase() === name);
    return it ? it.sku : o.cosmo_program_id;
  };
  const reason = (o) => {
    if (o.status === 'completed') return o.supplier === 'yougotagift' ? 'YouGotaGift issued the gift card code.' : `Cosmo issued ${nf(o.cosmo_total_points || o.destination_points)} ${RCO_UNIT[o.partner_key] || 'points'}.`;
    if (o.status === 'failed') return (o.error_message || 'Not issued') + '. The points went back.';
    if (o.status === 'unknown') return `Cosmo has not confirmed the transfer after ${nf(o.attempts)} tries. The points stay held until it does.`;
    if (o.status === 'submitting') return 'Sent to Cosmo. Waiting for its answer.';
    return 'Queued for Cosmo.';
  };
  const two = (a, b) => `<span class="flex flex-col"><span class="text-sm font-semibold text-grey-900">${a}</span><span class="text-xs font-medium text-grey-400">${b}</span></span>`;
  const body = page.map((o) => { const st = RCO_ST[o.status] || ['Placed', 'info'], bank = o.bank_name || 'Nova Bank'; return { cells: [
    `<span class="text-sm font-semibold text-grey-900 whitespace-nowrap">${esc(String(o.reference_number).split('-').slice(0, 3).join('-'))}</span>`,
    `<span class="whitespace-nowrap">${new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>`,
    esc(o.customer_ref), two(esc(bank), esc(bank === 'Nova Bank' ? 'Nova Rewards' : bank + ' Rewards')),
    o.supplier === 'yougotagift' ? 'YouGotaGift' : 'Cosmo Points', two(esc(rcoItem(o)), esc(sku(o))),
    `<span class="font-semibold text-grey-900">${nf(o.debit_points)}</span>`, `AED ${nf(o.debit_value_subunits / 100)}`,
    `<span class="whitespace-nowrap text-xs font-medium text-grey-600">${esc(o.cosmo_transaction_id || '–')}</span>`,
    `<span class="flex flex-col gap-1">${badge(st[0], st[1])}<span class="text-xs font-medium text-grey-400" style="min-width:12rem">${esc(reason(o))}</span></span>`] }; });
  const empty = `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">No orders match these filters.</p></div>`;
  const pgBtn = (to, label, dis) => `<button type="button" data-x="rcopg" data-v="${to}" class="${BTN_OUT} h-9 px-3"${dis ? ' disabled' : ''}>${label}</button>`;
  const foot = `<div class="border-grey-20 flex flex-wrap items-center justify-between gap-3 border-t bg-white px-4 py-2"><span class="text-primary-300 text-sm font-semibold">${rows.length ? 'Showing ' + nf(from + 1) + ' to ' + nf(from + page.length) + ' of ' + nf(rows.length) + ' orders' : 'Showing 0 of 0 orders'}</span>
    <div class="flex items-center gap-2">${pgBtn(f.page - 1, 'Previous', f.page <= 1)}<span class="text-sm font-semibold text-grey-600">Page ${nf(f.page)} of ${nf(pages)}</span>${pgBtn(f.page + 1, 'Next', f.page >= pages)}</div></div>`;
  return k + card('Redemption Orders', '', '', controls + (rows.length ? table(['Order', 'Placed', 'Customer', 'Bank and programme', 'Supplier', 'Item', 'Points debited', 'Money value', 'Reward reference', 'State and reason'], body, [6, 7]) : empty) + foot, false);
};
/* ---------- Page: Redemption Analytics ----------
   Real wallet orders only (window.__LH_RC_ORDERS, the same list as Redemption Catalogue -> Orders and Pulse Admin). No sample history. */
S.ran = { per: 'all' };
const RAN_PER = [['all', 'All time'], ['30', 'Last 30 days'], ['7', 'Last 7 days']];
const ranType = (o) => (o.supplier === 'yougotagift' ? 'Gift cards' : 'Airline and hotel transfers');
const ranItemKey = (o) => {
  if (o.supplier !== 'yougotagift') return o.partner_name || o.partner_key;
  const off = window.PulseStore && window.PulseStore.state && window.PulseStore.state.offerById[o.cosmo_program_id];
  return (off && off.brand ? off.brand.name : o.partner_key) + ' gift card';
};
const ranDay = (v) => { const d = new Date(v); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ranBars = (days, val) => {
  const W = 760, H = 180, top = 12, bot = 26, max = Math.max(1, ...days.map(val)), bw = W / days.length;
  const step = Math.max(1, Math.ceil(days.length / 8));
  const bars = days.map((d, i) => { const h = Math.round((H - top - bot) * val(d) / max), x = i * bw;
    return `<g><title>${new Date(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${nf(val(d))} points, ${nf(d.n)} order${d.n === 1 ? '' : 's'}</title>`
      + `<rect x="${(x + bw * 0.18).toFixed(1)}" y="${H - bot - h}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(h, val(d) ? 2 : 0)}" rx="3" fill="var(--color-primary-300)"></rect>`
      + (i % step === 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--color-grey-200)">${new Date(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</text>` : '') + `</g>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Points redeemed by day"><line x1="0" x2="${W}" y1="${H - bot}" y2="${H - bot}" stroke="var(--color-grey-40, #e5e7e8)"></line>`
    + `<text x="0" y="10" font-size="11" fill="var(--color-grey-200)">${nf(max)} pts</text>${bars}</svg>`;
};
const redemptionAnalytics = () => {
  const all = window.__LH_RC_ORDERS, f = S.ran;
  const head = `${pageHead('Redemption Analytics', '')}<div>${tabs(f.per, RAN_PER, 'ranper')}</div>`;
  if (!all) return `<div class="flex flex-col gap-6 pb-8">${head}${card('Redemptions', '', '', `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">Loading orders</p></div>`, false)}</div>`;
  const now = Date.now(), from = f.per === 'all' ? 0 : now - (+f.per) * 864e5;
  const rows = all.filter((o) => Date.parse(o.created_at) >= from), ok = rows.filter((o) => o.status !== 'failed');
  if (!rows.length) return `<div class="flex flex-col gap-6 pb-8">${head}${card('Redemptions', '', '', `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">No redemptions in this period</p><p class="text-sm font-medium text-grey-200">Customers redeem in the wallet, under Redeem.</p></div>`, false)}</div>`;
  const pts = ok.reduce((t, o) => t + o.debit_points, 0), aed = ok.reduce((t, o) => t + o.debit_value_subunits / 100, 0);
  const custs = new Set(rows.map((o) => o.customer_ref)).size, done = rows.filter((o) => o.status === 'completed').length;
  const failed = rows.filter((o) => o.status === 'failed'), waiting = rows.length - done - failed.length;
  const k = KPIS([kpi('Points Redeemed', 'ph:coins', nf(pts), 'AED ' + nf(aed) + ' value'), kpi('Orders', 'ph:receipt', nf(rows.length), nf(custs) + ' customer' + (custs === 1 ? '' : 's')),
    kpi('Average Order', 'ph:chart-bar', nf(ok.length ? Math.round(pts / ok.length) : 0) + ' pts', 'AED ' + nf(ok.length ? Math.round(aed / ok.length) : 0)),
    kpi('Fulfilled', 'ph:check-circle', Math.round(done / rows.length * 100) + '%', nf(waiting) + ' waiting · ' + nf(failed.length) + ' failed')]);
  // by day: the period, or from the first order (at most 90 days) for all time
  const first = Math.min(...rows.map((o) => Date.parse(o.created_at)));
  const start = f.per === 'all' ? Math.max(Math.min(first, now - 29 * 864e5), now - 89 * 864e5) : from;   // at least 30 days, at most 90
  const days = []; for (let t = new Date(ranDay(start) + 'T00:00:00').getTime(); t <= now; t += 864e5) days.push({ day: ranDay(t), pts: 0, n: 0 });
  const dIdx = {}; days.forEach((d) => { dIdx[d.day] = d; });
  ok.forEach((o) => { const d = dIdx[ranDay(o.created_at)]; if (d) { d.pts += o.debit_points; d.n++; } });
  const chart = card('Points Redeemed by Day', '', '', `<div class="px-6">${ranBars(days, (d) => d.pts)}</div>`);
  const group = (keyOf) => { const m = {}; rows.forEach((o) => { const g = m[keyOf(o)] = m[keyOf(o)] || { n: 0, pts: 0, aed: 0, cu: new Set(), type: ranType(o) }; g.n++; g.cu.add(o.customer_ref); if (o.status !== 'failed') { g.pts += o.debit_points; g.aed += o.debit_value_subunits / 100; } }); return Object.entries(m).sort((a, b) => b[1].pts - a[1].pts); };
  const share = (v) => (pts ? Math.round(v / pts * 100) : 0) + '%';
  const byType = card('By Type', '', '', table(['Type', 'Orders', 'Points', 'Value', 'Share of points'],
    group(ranType).map(([t, g]) => ({ cells: [esc(t), nf(g.n), `<span class="font-semibold text-grey-900">${nf(g.pts)}</span>`, 'AED ' + nf(g.aed), share(g.pts)] })), [1, 2, 3, 4]), false);
  const ST = [['Fulfilled', rows.filter((o) => o.status === 'completed'), 'ok'], ['Waiting for the supplier', rows.filter((o) => ['pending', 'submitting', 'unknown'].includes(o.status)), 'warn'], ['Failed, points returned', failed, 'bad']];
  const reasons = {}; failed.forEach((o) => { const r = o.error_message || 'Not issued'; reasons[r] = (reasons[r] || 0) + 1; });
  const byStatus = card('Order Status', '', '', table(['Status', 'Orders', 'Points'], ST.map(([l, list, tone]) => ({ cells: [badge(l, tone), nf(list.length), nf(list.reduce((t, o) => t + o.debit_points, 0))] })), [1, 2])
    + (failed.length ? `<div class="flex flex-col gap-1 px-6 pt-2">${Object.entries(reasons).map(([r, n]) => `<p class="text-sm font-medium text-grey-600">${nf(n)} × ${esc(r)}</p>`).join('')}</div>` : ''), false);
  const top = card('Top Items', '', '', table(['Item', 'Type', 'Orders', 'Customers', 'Points', 'Value'],
    group(ranItemKey).slice(0, 10).map(([name, g]) => ({ cells: [`<span class="text-sm font-semibold text-grey-900">${esc(name)}</span>`, esc(g.type), nf(g.n), nf(g.cu.size), nf(g.pts), 'AED ' + nf(g.aed)] })), [2, 3, 4, 5]), false);
  return `<div class="flex flex-col gap-6 pb-8">${head}${k}${chart}<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">${byType}${byStatus}</div>${top}</div>`;
};
const redemptionPage = () => {
  const pg = LH_PROGS.find((x) => x.id === S.rc.pid) || LH_PROGS[0];
  const pick = `<div class="flex flex-wrap items-end gap-3"><div style="min-width:22rem">${field('rc.pid', 'Programme', select('rc.pid', LH_PROGS.map((x) => [x.id, x.name + ' · ' + x.kind]), pg.id))}</div></div>`;
  if (pg.cur !== 'points') {
    return `<div class="flex flex-col gap-6 pb-8">${pageHead('Redemption Catalogue', `${esc(pg.name)} pays cashback, so it has no redemption catalogue.`, legend())}${pick}`
      + card('No redemption catalogue for this programme', '', tagB('RC-20'),
        `<p class="text-sm font-medium text-grey-600" data-req="RC-20">Customers in ${esc(pg.name)} earn cashback. The bank credits it to their account.</p>
         <p class="text-sm font-medium text-grey-600">There is nothing to redeem, so this programme has no catalogue items.</p>
         <p class="text-sm font-medium text-grey-600">A redemption catalogue applies to a points programme. Select ${esc((LH_PROGS.find((x) => x.cur === 'points') || {}).name || 'a points programme')} above.</p>`) + `</div>`;
  }
  const f = S.rcq, rows = rcFiltered(), total = rows.length;
  const incAll = S.rcItems.filter((x) => x.on).length, incHere = rows.filter((x) => x.on).length;
  const pages = Math.max(1, Math.ceil(total / RC_PER));
  if (f.page > pages) f.page = pages;
  const from = (f.page - 1) * RC_PER, page = rows.slice(from, from + RC_PER);
  const pgBtn = (to, label, dis) => `<button type="button" data-x="rcpg" data-v="${to}" class="${BTN_OUT} h-9 px-3"${dis ? ' disabled' : ''}>${label}</button>`;
  const controls = `<div class="flex flex-wrap items-end gap-3 px-6" data-req="RC-28">
    <div style="min-width:18rem">${field('rcQ', 'Search item', `<input id="rcQ" data-x="in" data-k="rcq.q" class="${INPUT}" value="${esc(f.q)}" autocomplete="off" enterkeyhint="search" placeholder="Item name, item ID or supplier SKU">`)}</div>
    <div class="w-44">${field('rcq.sup', 'Supplier', select('rcq.sup', [['', 'All suppliers']].concat(RC_SUPS.map((x) => [x, x])), f.sup))}</div>
    <div class="w-44">${field('rcq.cat', 'Category', select('rcq.cat', [['', 'All categories']].concat(RC_CATS.map((x) => [x, x])), f.cat))}</div>
    <div class="w-36">${field('rcq.mkt', 'Market', select('rcq.mkt', [['', 'All markets']].concat(RC_MKTS.map((x) => [x[0], x[0] + ' · ' + x[1]])), f.mkt))}</div>
    <div class="w-40">${field('rcq.st', 'State', select('rcq.st', [['', 'Included and excluded'], ['in', 'Included'], ['out', 'Excluded']], f.st))}</div>
    <div class="w-48">${field('rcq.sort', 'Sort', select('rcq.sort', RC_SORTS, f.sort))}</div>
    ${rcActiveF() ? `<div class="pb-0.5"><button type="button" data-x="rcclear" class="${BTN_OUT} h-9 px-3">Clear filters</button></div>` : ''}
  </div>`;
  const bulk = `<div class="flex flex-wrap items-center justify-between gap-3 border-t border-grey-20 px-6 pt-4" data-req="RC-25">
    <p class="text-sm font-medium text-grey-600">${nf(total)} item${total === 1 ? '' : 's'} match. ${nf(incHere)} of them are included.</p>
    <div class="flex flex-wrap items-center gap-2">${tagB('RC-25')}
      <button type="button" data-x="rcbulk" data-v="in" class="${BTN_OUT} h-9 px-3"${total ? '' : ' disabled'}>Include all ${nf(total)}</button>
      <button type="button" data-x="rcbulk" data-v="out" class="${BTN_OUT} h-9 px-3"${total ? '' : ' disabled'}>Exclude all ${nf(total)}</button></div>
  </div>`;
  const ask = f.ask ? (() => {
    const want = f.ask === 'in', chg = rows.filter((x) => !!x.on !== want).length;
    return `<div class="mx-6 flex flex-col gap-3 rounded-xl border border-warning-200 px-5 py-4" style="background:#fcf1ea66" role="alertdialog" aria-label="Confirm bulk change">
      <p class="text-sm font-bold text-grey-900">${want ? 'Include' : 'Exclude'} ${nf(total)} item${total === 1 ? '' : 's'} in ${esc(pg.name)}?</p>
      <p class="text-sm font-medium text-grey-600">This applies only to the ${nf(total)} item${total === 1 ? '' : 's'} that match your filters now. ${esc(rcScope())}</p>
      <p class="text-sm font-medium text-grey-600">${nf(chg)} change. ${nf(total - chg)} ${total - chg === 1 ? 'is' : 'are'} already ${want ? 'included' : 'excluded'}. ${want ? 'Included items go last in the catalogue order.' : 'Excluded items lose their rank.'}</p>
      <div class="flex flex-wrap gap-3"><button type="button" data-x="rcbulkok" class="${BTN_PRI}">${want ? 'Include' : 'Exclude'} ${nf(total)} item${total === 1 ? '' : 's'}</button><button type="button" data-x="rcbulkno" class="${BTN_OUT}">Cancel</button></div></div>`;
  })() : '';
  const incCount = incAll;
  const rankCell = (x) => {
    if (!x.on) return '<span class="text-grey-100">–</span>';
    const btn = (dir, icon, dis) => `<button type="button" data-x="rcmv" data-v="${x.id}:${dir}" aria-label="Move ${esc(x.name)} ${dir}" class="flex size-7 cursor-pointer items-center justify-center rounded-md border border-grey-20 bg-white text-grey-600 hover:bg-primary-10 disabled:opacity-40 disabled:cursor-not-allowed"${dis ? ' disabled' : ''}>${ic(icon, 'size-4')}</button>`;
    return `<div class="flex items-center justify-end gap-1.5"><span class="text-sm font-semibold text-grey-900">${nf(x.rk)}</span>${btn('up', 'ph:caret-up', x.rk <= 1)}${btn('down', 'ph:caret-down', x.rk >= incCount)}</div>`;
  };
  const body = page.map((x) => ({ attr: 'data-req="RC-21"', cells: [
    `<span class="flex flex-col"><span class="text-sm font-semibold text-grey-900">${esc(x.name)}</span><span class="text-xs font-medium text-grey-400">${x.id} · ${esc(x.sku)}</span></span>`,
    badge(x.sup, 'info'), esc(x.cat), `<span data-req="RC-24">${esc(x.mkt)}</span>`,
    `<span class="font-semibold text-grey-900">${nf(x.pts)}</span>`,
    `<span data-req="RC-24">${x.cur} ${nf(x.val)}</span>`,
    badge(x.av, RC_AV[x.av] || 'out', 'RC-22'),
    `<div class="flex items-center gap-2"><span class="text-xs font-semibold ${x.on ? 'text-primary-500' : 'text-grey-100'}">${x.on ? 'Included' : 'Excluded'}</span>${SW(x.on, `data-x="rcsw" data-v="${x.id}" aria-label="${esc(x.name)} ${x.cur} ${x.val} ${x.mkt}"`)}</div>`,
    rankCell(x)] }));
  const empty = `<div class="px-6 py-16 text-center"><p class="text-base font-semibold text-grey-900">No catalogue item matches</p><p class="text-sm font-medium text-grey-200">Change the search or the filters.</p></div>`;
  const foot = `<div class="border-grey-20 flex flex-wrap items-center justify-between gap-3 border-t bg-white px-4 py-2" data-req="RC-28">
    <div class="flex items-center gap-3 whitespace-nowrap"><span class="text-primary-500 text-xs leading-4.5 font-bold tracking-tight uppercase">Catalogue items</span><span id="rc-count" class="text-primary-300 text-sm leading-5.25 font-semibold">${total ? nf(from + 1) + ' to ' + nf(from + page.length) : '0'} of ${nf(total)} matching · ${nf(S.rcItems.length)} in total · ${nf(incAll)} included</span></div>
    <div class="flex items-center gap-2">${pgBtn(f.page - 1, 'Previous', f.page <= 1)}<span class="text-sm font-semibold text-grey-600">Page ${nf(f.page)} of ${nf(pages)}</span>${pgBtn(f.page + 1, 'Next', f.page >= pages)}</div></div>`;
  const rules = `<div class="flex flex-col gap-1 px-6">
    <p class="text-sm font-medium text-grey-600" data-req="RC-20">An excluded item does not appear to your customers and takes no orders.</p>
    <p class="text-sm font-medium text-grey-600" data-req="RC-20">Rank sets the order of included items in ${esc(pg.name)} only. The supplier catalogue does not change.</p></div>`;
  const panel = card('Catalogue items', ``, tagB('RC-20 RC-21 RC-28'),
    controls + rules + bulk + ask + (total ? table(['Item', 'Supplier', 'Category', 'Market', 'Points price', 'Money value', 'Availability', 'Included', 'Rank'], body, [4, 5, 8]) : empty) + foot, false);
  const rcTabs = `<div>${tabs(S.rc.tab, [['items', 'Catalogue'], ['orders', 'Orders']], 'rctab')}</div>`;
  if (S.rc.tab === 'orders') return `<div class="flex flex-col gap-6 pb-8">${pageHead('Redemption Catalogue', '', legend())}${pick}${rcTabs}${rcoPanel()}</div>`;
  return `<div class="flex flex-col gap-6 pb-8">${pageHead('Redemption Catalogue', `${nf(incAll)} of ${nf(S.rcItems.length)} items are included in ${esc(pg.name)}.`, legend())}${pick}${rcTabs}${rcContext()}${panel}</div>`;
};
/* ---------- Scheduled CLO offers: the bank changes the start date, or takes the offer live now (Dennis, 11 Dec 2026).
   Only for an offer the bank accepted that is not live yet. The start date is the bank's own (the shared store keeps one per bank). ---------- */
const SD = { id: 0, date: '', err: '' };
const ymdOf = (v) => { const d = new Date(v); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const todayYmd = () => ymdOf(Date.now());
const longD = (v) => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const campOf = (id) => DB().campaigns.find((c) => c.id === +id);
const startActions = (c) => (c.status !== 'accepted' ? '' : `<div class="flex shrink-0 items-center gap-3"><button type="button" data-x="cmstart" data-v="${c.id}" class="${BTN_OUT}">${ic('ph:calendar-check', 'size-4')} Change Start Date</button><button type="button" data-x="cmlive" data-v="${c.id}" class="${BTN_PRI}">${ic('ph:pulse', 'size-4')} Go Live Now</button></div>`);
const DLG_H = 'text-secondary-300 text-2xl leading-[1.2] font-semibold', DLG_P = 'text-sm leading-6 text-grey-200';
const SD_LBL = 'text-secondary-300 mb-2 flex w-full items-center gap-0 text-base leading-none font-medium uppercase';
const SD_FIELD = 'border-grey-40 text-primary-500 min-h-13.5 w-full rounded-lg border border-solid px-4 text-base font-semibold outline-hidden bg-white';
const sdRecap = (rows) => `<div class="bg-grey-10 border-grey-20 flex w-full flex-col rounded-lg border">${rows.map((x, i) => `<div class="flex items-center justify-between gap-4 px-4 py-3 ${i < rows.length - 1 ? 'border-grey-20 border-b' : ''}"><span class="text-sm font-medium text-grey-400">${x[0]}</span><span class="text-primary-500 text-right text-sm font-semibold">${x[1]}</span></div>`).join('')}</div>`;
const sdDialog = (html) => {
  document.querySelectorAll('.x-overlay').forEach((o) => o.remove());
  const o = document.createElement('div');
  o.className = 'x-overlay';
  o.innerHTML = `<div class="x-dialog h-dlg relative flex w-160 max-w-[95vw] flex-col gap-6 rounded-xl border p-6" role="dialog" aria-modal="true">${html}<button type="button" data-act="close-dlg" class="bg-primary-10 text-primary-500 absolute top-4 right-4 flex size-8 items-center justify-center rounded-full hover:opacity-80">${ic('ph:x', 'size-5')}<span class="sr-only">Close</span></button></div>`;
  o.addEventListener('mousedown', (e) => { if (e.target === o) o.remove(); });
  document.body.appendChild(o);
  return o;
};
const sdHead = (t, p) => `<div class="flex flex-col gap-2 pr-10"><h2 class="${DLG_H}">${t}</h2>${p ? `<p class="${DLG_P}">${p}</p>` : ''}</div>`;
const sdFoot = (btns) => `<div class="flex w-full flex-col gap-3 md:flex-row md:gap-5">${btns}</div>`;
const startForm = (c) => `${sdHead('Change the start date?', `<span class="font-semibold text-grey-900">${esc(c.brand)} · ${esc(c.name)}</span> goes live on the new date at 09:00 GST. Pick today to go live now.`)}
  <div><label for="sd-date" class="${SD_LBL}">Start date</label><input id="sd-date" type="date" class="${SD_FIELD}" value="${SD.date}" min="${todayYmd()}" max="${ymdOf(c.end)}" aria-invalid="${!!SD.err}">${SD.err ? `<p class="text-destructive pt-2 text-xs" role="alert">${esc(SD.err)}</p>` : ''}</div>
  ${sdRecap([['Current start', longD(c.start)], ['Ends', longD(c.end)]])}
  ${sdFoot(`<button type="button" data-act="close-dlg" class="${BTN_OUT}">Cancel</button><button type="button" data-x="cmstartok" data-v="${c.id}" class="${BTN_PRI}">Save Start Date</button>`)}`;
const openStart = (c) => { Object.assign(SD, { id: c.id, date: ymdOf(c.start), err: '' }); sdDialog(startForm(c)); };
const openLive = (c) => sdDialog(`${sdHead('Go live now?', `Customers with the selected cards see <span class="font-semibold text-grey-900">${esc(c.brand)} · ${esc(c.name)}</span> in the app from now.`)}
  ${sdRecap([['Planned start', longD(c.start)], ['Goes live', 'Today · now'], ['Ends', longD(c.end)], ['Cashback', `${c.cashback}%`]])}
  ${sdFoot(`<button type="button" data-act="close-dlg" class="${BTN_OUT}">Cancel</button><button type="button" data-x="cmliveok" data-v="${c.id}" class="${BTN_PRI}">Go Live Now</button>`)}`);
const saveCamps = (c) => {
  c.startBy = (DB().user || {}).name || 'Nova Bank';
  try { localStorage.setItem('lunehubBankDemo', JSON.stringify(DB())); } catch (e) { /* private mode */ }
  document.querySelectorAll('.x-overlay').forEach((o) => o.remove());
  rerender();
};
const goLive = (c) => { c.status = 'live'; c.start = new Date().toISOString(); saveCamps(c); toast('Campaign is live. Customers see it in the app now.'); };
const saveStart = (c) => {
  const v = (document.getElementById('sd-date') || {}).value || '';
  SD.date = v;
  SD.err = !v ? 'Pick a start date.' : v < todayYmd() ? 'Pick today or a later date.' : v > ymdOf(c.end) ? `Pick a date on or before the end date, ${longD(c.end)}.` : v === ymdOf(c.start) ? 'This is the current start date. Pick another date.' : '';
  if (SD.err) { const d = document.querySelector('.x-overlay .x-dialog'); if (d) { const close = d.lastElementChild.outerHTML; d.innerHTML = startForm(c) + close; } return; }
  if (v === todayYmd()) return goLive(c);
  c.start = new Date(`${v}T09:00:00`).toISOString(); saveCamps(c);
  toast(`Start date changed. The campaign goes live on ${longD(c.start)}.`);
};

window.EXT = { canAccept, campTx, rulesTab, P, tagP, tagB, progPicker, progCards, progsCovered, acceptHint, progList, CARD_PROGS, startActions };
window.__LH_EXT = Object.assign(window.__LH_EXT || {}, { MEMBERS });   // TECH-10875: the pulse-store block adds wallet customers from Pulse

/* ---------- Events (namespaced data-x so they never clash with the Pulse app) ---------- */
const toast = (m) => { if (window.__TOAST) window.__TOAST('success', m); };
const setPath = (key, v) => { const k = key.split('.'); let o = k[0] === 'rule' ? S.rules[curId()] : S; const ks = k[0] === 'rule' ? k.slice(1) : k; ks.slice(0, -1).forEach((x) => { o = o[x]; }); o[ks[ks.length - 1]] = v; };
const getPath = (key) => { const k = key.split('.'); let o = k[0] === 'rule' ? S.rules[curId()] : S; (k[0] === 'rule' ? k.slice(1) : k).forEach((x) => { o = o[x]; }); return o; };
const curId = () => +((location.hash.match(/dispatch\/(\d+)/) || [])[1] || 0);
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-x]'); if (!t) return;
  const x = t.dataset.x, v = t.dataset.v;
  if (x === 'in' || x === 'set') return;
  e.preventDefault(); e.stopPropagation();
  if (x === 'toast') return toast(v);
  if (x === 'cmstart' || x === 'cmlive' || x === 'cmstartok' || x === 'cmliveok') {
    const c = campOf(v); if (!c || c.status !== 'accepted') return;
    return x === 'cmstart' ? openStart(c) : x === 'cmlive' ? openLive(c) : x === 'cmstartok' ? saveStart(c) : goLive(c);
  }
  if (x === 'stab') { S.settle.tab = v; S.settle.entry = null; }
  if (x === 'sfilter') S.settle.filter = v;
  if (x === 'entry') S.settle.entry = v || null;
  if (x === 'vtab') S.svc.tab = v;
  if (x === 'pgpick') { const [cid, nm] = v.split('|'); S.pgSel[cid] = nm; }
  if (x === 'rtab') S.rep.tab = v;
  if (x === 'ctab') S.svc.ctab = v;
  if (x === 'ptab') S.prog.tab = v;
  if (x === 'gsel') { const [i, a] = v.split(':'), g = S.game[+i]; g.st = a === 'on' ? 'Selected' : a === 'no' ? 'Declined' : 'Stopped'; toast(a === 'on' ? g.name + ' selected. It goes live on its start date.' : a === 'no' ? g.name + ' declined. Lune is told.' : g.name + ' stopped. Customers keep what they earned.'); }
  if (x === 'esel') { const e2 = S.events[+v]; e2[3] = e2[3] ? 0 : 1; toast(e2[0] + (e2[3] ? ' selected.' : ' stopped.')); }
  if (x === 'rktab') S.rank.tab = v;
  if (x === 'otab') S.ops.tab = v;
  if (x === 'golive') { S.ops.decided = v === 'go' ? 'Go recorded by Dennis Jedburgh' : 'No-go recorded by Dennis Jedburgh'; toast(v === 'go' ? 'Go recorded. Pulse launches on the start date.' : 'No-go recorded. The launch owner gets the reason.'); }
  if (x === 'role') { S.svc.role = 'bank'; }
  if (x === 'tx') { S.svc.tx = v; S.svc.pick = false; }
  if (x === 'svcpick') S.svc.pick = true;
  if (x === 'rcg') S.rcg = !S.rcg;
  if (x === 'mpick') S.prog.mcust = v;
  if (x === 'cpnew') { S.cprog.open = true; S.cprog.err = ''; }
  if (x === 'cpcancel') S.cprog.open = false;
  if (x === 'affsw') { const a = S.aff.find((y) => y.id === v); a.on = !a.on; toast(`${a.m} · ${a.name} is ${a.on ? 'on. Customers see it in your app.' : 'off. Customers no longer see it.'}`); }
  if (x === 'affpg') { S.affq.page = +v; S.affq.ask = ''; }
  if (x === 'affclear') { Object.assign(S.affq, { q: '', net: '', cat: '', st: '', page: 1, ask: '' }); }
  if (x === 'affbulk') S.affq.ask = v;
  if (x === 'affbulkno') S.affq.ask = '';
  if (x === 'rcsw') { const it = S.rcItems.find((y) => y.id === v); it.on = !it.on; it.rk = it.on ? 1e9 : 0; rcReRank(); toast(`${it.name} ${it.cur} ${nf(it.val)} is ${it.on ? 'included. Customers see it in your catalogue.' : 'excluded. Customers no longer see it.'}`); }
  if (x === 'rcmv') { const [id, dir] = v.split(':'); const it = rcMove(id, dir); if (it) toast(`${it.name} ${it.cur} ${nf(it.val)} is now rank ${nf(it.rk)}.`); }
  if (x === 'rcpg') { S.rcq.page = +v; S.rcq.ask = ''; }
  if (x === 'rctab') S.rc.tab = v;
  if (x === 'ranper') S.ran.per = v;
  if (x === 'rcopg') S.rco.page = +v;
  if (x === 'rcoclear') Object.assign(S.rco, { q: '', sup: '', st: '', page: 1 });
  if (x === 'rcclear') { Object.assign(S.rcq, { q: '', sup: '', cat: '', mkt: '', st: '', page: 1, ask: '' }); }
  if (x === 'rcbulk') S.rcq.ask = v;
  if (x === 'rcbulkno') S.rcq.ask = '';
  if (x === 'rcbulkok') { const want = S.rcq.ask === 'in', set = rcFiltered(); let n = 0; set.forEach((it) => { if (!!it.on !== want) { it.on = want; it.rk = want ? 1e9 : 0; n++; } }); rcReRank(); S.rcq.ask = ''; toast(`${nf(n)} item${n === 1 ? '' : 's'} ${want ? 'included' : 'excluded'}. ${nf(set.length - n)} ${set.length - n === 1 ? 'was' : 'were'} already ${want ? 'included' : 'excluded'}.`); }
  if (x === 'affbulkok') { const want = S.affq.ask === 'on', set = affFiltered(); let n = 0; set.forEach((a) => { if (!!a.on !== want) { a.on = want; n++; } }); S.affq.ask = ''; toast(`${nf(n)} affiliate campaign${n === 1 ? '' : 's'} turned ${want ? 'on' : 'off'}. ${nf(set.length - n)} were already ${want ? 'on' : 'off'}.`); }
  if (x === 'aantab') { S.aan.tab = v; S.aan.sort = ''; S.aan.page = 1; }
  if (x === 'aanby') { S.aan.by = v; S.aan.sort = ''; S.aan.page = 1; }
  if (x === 'aansort') { const cur = (S.aan.sort || aanView().def).split(':'); S.aan.sort = v + ':' + (cur[0] === v && cur[1] === 'desc' ? 'asc' : 'desc'); S.aan.page = 1; }
  if (x === 'aanpg') S.aan.page = +v;
  if (x === 'txpg') { const [k, pg] = v.split(':'); (S.txpg = S.txpg || {})[k] = +pg; rerender(); return; }
  if (x === 'aanclear') Object.assign(S.aan, { range: '90d', camp: '', net: '', how: '', st: '', page: 1 });
  if (x === 'aanexp') return aanCsv();
  if (x === 'choose') setPath(t.dataset.k, v);
  if (x === 'toggle') setPath(t.dataset.k, !getPath(t.dataset.k));
  if (x === 'fail') { const f = S.settle.failed[+v]; if (t.dataset.a === 'retry') { f.tries++; f.status = 'Retry scheduled'; toast('Retry sent with the next file.'); } else { f.status = 'Closed: not paid'; toast('Closed as not paid.'); } }
  if (x === 'export') return toast(`Export started. The ${v} file arrives in your downloads.`);
  if (x === 'tplprev') S.prog.prev = +v;
  if (x === 'tplclose') S.prog.prev = null;
  if (x === 'tplok') { S.prog.tpl[+v].st = 'Approved'; toast('Template approved. Lune’s team activates it.'); }
  rerender();
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && ['tx', 'entry'].includes(e.target.dataset.x)) e.target.click(); });
document.addEventListener('input', (e) => { const t = e.target; if (!t.dataset || t.dataset.x !== 'in') return; setPath(t.dataset.k, t.value);
  if (t.dataset.k === 'prog.mq') { rerender(); const el = document.getElementById('memQ'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (er) { /* not a text input */ } } }
  if (t.dataset.k === 'affq.q') { S.affq.page = 1; S.affq.ask = ''; rerender(); const el = document.getElementById('affQ'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (er) { /* not a text input */ } } }
  if (t.dataset.k === 'rco.q') { S.rco.page = 1; rerender(); const el = document.getElementById('rcoQ'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (er) { /* not a text input */ } } }
  if (t.dataset.k === 'rcq.q') { S.rcq.page = 1; S.rcq.ask = ''; rerender(); const el = document.getElementById('rcQ'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (er) { /* not a text input */ } } } });
document.addEventListener('change', (e) => {
  const t = e.target; if (!t.dataset) return;
  if (t.dataset.x === 'in' && t.tagName === 'SELECT') setPath(t.dataset.k, t.value);
  if (t.dataset.x === 'set' && /^affq\./.test(t.dataset.k)) { setPath(t.dataset.k, t.value); S.affq.page = 1; S.affq.ask = ''; rerender(); }
  if (t.dataset.x === 'set' && /^rcq\./.test(t.dataset.k)) { setPath(t.dataset.k, t.value); S.rcq.page = 1; S.rcq.ask = ''; rerender(); }
  if (t.dataset.x === 'set' && /^rco\./.test(t.dataset.k)) { setPath(t.dataset.k, t.value); S.rco.page = 1; rerender(); }
  if (t.dataset.x === 'set' && /^aan\./.test(t.dataset.k)) { setPath(t.dataset.k, t.value); S.aan.page = 1; rerender(); }
  if (t.dataset.x === 'set' && t.dataset.k === 'rc.pid') { S.rc.pid = t.value; S.rcq.page = 1; S.rcq.ask = ''; rerender(); }
  if (t.dataset.x === 'set') { if (t.dataset.k === 'rep.period') { S.rep.period = +t.value; rerender(); } if (t.dataset.k === 'rep.sel') { S.rep.sel = t.value; rerender(); } if (t.dataset.k === 'prog.pid') { S.prog.pid = t.value; rerender(); } }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault(); e.stopPropagation();
  if (f.dataset.form === 'cpreq') { const q = S.cprog; q.err = q.text.trim().length < 5 ? 'Write the change you need.' : ''; if (!q.err) { q.sent.unshift({ id: 'BCR-0' + (14 + q.sent.length), prog: (CARD_PROGS.find((p) => p.id === q.prog) || {}).name || '', text: q.text.trim() }); q.text = ''; q.open = false; toast('Request sent. Lune applies the BIN change and tells you.'); } }
  if (f.dataset.form === 'gw') { const g = S.svc.gw, n = parseFloat(g.amt); g.err = (isNaN(n) || !n) ? 'Enter an amount other than 0.' : !g.reason ? 'Choose a reason code.' : ''; if (!g.err) { S.svc.gwList.unshift({ id: 'ADJ-00' + (50 + S.svc.gwList.length), amount: n, reason: g.reason }); S.svc.gw = { amt: '', reason: '', err: '' }; toast('Sent for approval. A second user must approve it.'); } }
  if (f.dataset.form === 'exp') { const t = S.rank.t, h = +t.hold; t.err = !t.name.trim() || !t.a.trim() || !t.b.trim() ? 'Enter a name and both versions.' : !(h > 0 && h < 50) ? 'Enter a holdout between 1 and 49%.' : ''; if (!t.err) { S.rank.tests.unshift({ id: 'EXP-0' + (8 + S.rank.tests.length), name: t.name, a: t.a, b: t.b, hold: String(h), status: 'Running', day: 0 }); S.rank.t = { name: '', a: '', b: '', hold: '10', err: '' }; toast('Test started. The holdout group stays the same for the whole test.'); } }
  if (f.dataset.form === 'chg') { const q = S.ops.chg; q.err = !q.value.trim() || !q.from ? 'Enter the new value and the date.' : ''; if (!q.err) { const c = camps().find((y) => String(y.id) === q.camp) || {}; S.ops.chgs.unshift({ id: 'CHG-0' + (31 + S.ops.chgs.length), camp: c.brand + ' · ' + c.name, type: q.type, value: q.value, from: q.from }); q.value = ''; q.from = ''; toast('Sent for approval.'); } }
  if (f.dataset.form === 'mem') { const h = memFind(S.prog.mq); if (h.length) S.prog.mcust = h[0].id; }
  if (f.dataset.form === 'svc' && !S.svc.q.trim()) { const el = document.getElementById('svcQ'); if (el) el.focus(); return; }
  if (f.dataset.form === 'svc') { const v = S.svc.q.trim().toUpperCase(), tx = TXS.find((t) => t.id === v || t.merchant.toUpperCase() === v || t.camp.toUpperCase() === v); if (CUSTS[v]) S.svc.cust = v; S.svc.found = !!CUSTS[v] || !!tx || v.startsWith('CB-'); S.svc.pick = !!CUSTS[v] || (!!tx && tx.id !== v && TXS.filter((t) => t.merchant.toUpperCase() === v || t.camp.toUpperCase() === v).length > 1); if (tx && !S.svc.pick) S.svc.tx = tx.id; }
  rerender();
  if (f.dataset.form === 'mem') { const el = document.getElementById('memQ'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (er) { /* not a text input */ } } }
}, true);
})();
