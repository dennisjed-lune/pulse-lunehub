#!/usr/bin/env python3
"""Build LuneHub + RFP Wave 1: the LuneHub demo (demo-src/lunehub.html, unchanged source) with the add-on
(src/lunehub/ext.js), a few one-line hooks into the Pulse app, and RFP requirement tooltips.
Usage: python3 src/lunehub/build_lunehub.py   ->  ./lunehub-rfp.html"""
import json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(root, 'src', '_shared'))
from rfpids import used_ids
s = open(os.path.join(root, 'demo-src', 'lunehub.html')).read()
ext = open(os.path.join(root, 'src', 'lunehub', 'ext.js')).read()
reqs = json.load(open(os.path.join(root, 'src', '_shared', 'rfp-reqs.effective.json')))
tips = open(os.path.join(root, 'src', '_shared', 'req-tips.js')).read()
def patch(old, new, count=1):
    global s
    assert s.count(old) >= 1, 'hook not found: ' + old[:80]
    s = s.replace(old, new, count)
# 1. Sidebar: new Pulse pages next to Campaign Manager and Card Management
patch("[['/pulse/campaign-manager', 'Campaign Manager'], ['/pulse/card-management', 'Card Management']]",
      "[['/pulse/campaign-manager', 'CLO Manager', [['/pulse/card-management', 'Card Management'], ['/pulse/reports', 'Campaign Analytics']]], ['/pulse/affiliate-manager', 'Affiliate Manager', [['/pulse/affiliate-analytics', 'Affiliate Analytics']]], ['/pulse/redemption-catalogue', 'Redemption Catalogue', [['/pulse/redemption-orders', 'Redemption Orders']]], ['/pulse/customer-service', 'Customer Service'], ['/pulse/programme', 'Loyalty Programmes']]")
# 1a. Sidebar: CLO Manager groups Card Management and Campaign Analytics as its sub-items (Dennis, 11 Dec 2026)
patch('      ${items.map(([href, l]) => `<li><a href="#${href}" data-sidebar="menu-sub-button" data-active="${path === href || path.startsWith(href + \'/\')}" class="${SUB}"><span>${l}</span></a></li>`).join(\'\')}',
      '      ${items.map(([href, l, kids]) => `<li><a href="#${href}" data-sidebar="menu-sub-button" data-active="${path === href || path.startsWith(href + \'/\')}" class="${SUB}"><span>${l}</span></a>${kids ? `<ul class="mt-1 flex flex-col gap-1 border-l border-grey-40 pl-2" style="margin-left:.75rem" aria-label="${l}">${kids.map(([h2, l2]) => `<li><a href="#${h2}" data-sidebar="menu-sub-button" data-active="${path === h2 || path.startsWith(h2 + \'/\')}" class="${SUB}"><span>${l2}</span></a></li>`).join(\'\')}</ul>` : \'\'}</li>`).join(\'\')}')
# 1b. CLO Manager Accepted tab: newest live date first, so a campaign the bank just accepted is at the top (15 Dec 2026)
patch("ACCEPTED: ['date', 'asc'], COMPLETED", "ACCEPTED: ['date', 'desc'], COMPLETED")
# 2. Pulse app hooks: expose data and render; add the Rules tab on campaign details
patch("if (!DB || DB.v !== 4) DB = seed();", "if (!DB || DB.v !== 4) DB = seed();\nwindow.__PULSE_DB = () => DB;")
patch("const tabs = [['overview', 'Overview'], ['audience', 'Audience'], ['preview', 'Cardholder Preview']]",
      "const tabs = [['overview', 'Overview'], ['audience', 'Audience'], ['preview', 'Cardholder Preview'], ['rules', 'Rules']]")
patch("${tab === 'audience' ? tabAudience(c) : tab === 'preview' ? tabPreview(c) : tabOverview(c)}",
      "${tab === 'rules' ? window.EXT.rulesTab(c) : tab === 'audience' ? tabAudience(c) : tab === 'preview' ? tabPreview(c) : tabOverview(c)}")
patch("window.__RENDER = render;", "window.__RENDER = render;\nwindow.__PULSE_RENDER = render;")
# 2b. Original Pulse screens: show only what our RFP answers say is built today.
#     Plan items are gated by window.EXT.P(), which is now always true (switch removed 13 Nov 2026).
#     Not in our answers, or a Lune service: removed from the render. demo-src stays unchanged.
PL = "window.EXT.P()"
orig_patches = [
    # Campaign KPIs: week-on-week change is not in our answers. Audience, activations, rate, views stay (CL-9.7, CL-10.18).
    ("const dl = (v) => (live && v != null ? `${v > 0 ? '+' : ''}${v}% this week` : '');", "const dl = () => '';"),
    # Card products on a campaign: cardholder counts are enrolment counts, in the delivery plan (CL-10.18).
    ("<div class=\"flex shrink-0 items-center gap-2 text-grey-600\">${ic('ph:users', 'size-4 text-grey-300')}<p class=\"text-sm font-semibold\">${nf(k.holders)}</p></div>",
     "${" + PL + " ? `<div class=\"flex shrink-0 items-center gap-2 text-grey-600\">${ic('ph:users', 'size-4 text-grey-300')}<p class=\"text-sm font-semibold\">${nf(k.holders)}</p></div>` : ''}"),
    ("${editable ? note('These figures are approximate and can change by the time the campaign goes live.', 'mx-6') : ''}", ""),
    ("<div class=\"flex items-baseline gap-2\"><p class=\"text-2xl font-semibold text-grey-900\">${nf(targeted)}</p><p class=\"text-sm font-medium text-grey-100\">Targeted cardholders</p></div>",
     "${" + PL + " ? `<div class=\"flex items-baseline gap-2\">${window.EXT.tagP('CL-10.18')}<p class=\"text-2xl font-semibold text-grey-900\">${nf(targeted)}</p><p class=\"text-sm font-medium text-grey-100\">Targeted cardholders</p></div>` : ''}"),
    # Audience tab: the size stays (CL-11.9). The note about Lune's team rebuilding the audience is a service note.
    ("${c.status === 'pending_review' ? note(\"This is based on current data. Lune runs the targeting again before the campaign goes live.\") : ''}", ""),
    # Cardholder preview: follow the answer flow. Activate first (CL-5.2), nightly calculation and hold period (CL-7.7, CL-7.9), the bank credits (CL-7.1).
    ("'Cashback applies at checkout')", "'Activate the offer before you buy')"),
    ("step('ph:money-wavy-fill', 'Cashback credited on next statement', `Appears within ${c.refund} days of purchase date`, true)",
     "step('ph:money-wavy-fill', `${BANK} credits your cashback`, `After the ${c.refund}-day refund period`, true)"),
    # Accept and reject dialogs: remove service and policy notes.
    ("    ${note('This action cannot be undone. To pause after launch, contact your Lune partnership lead.')}\n", ""),
    (" has gone back to Lune. No cardholders are notified. Lune's partnership team replies within one business day.", " has gone back to Lune."),
    ("so it can't be accepted. Contact your Lune partnership lead.", "so it can't be accepted."),
    # Card Management: "Active Users" is not in our answers. Cardholder counts are in the delivery plan (CL-10.18).
    ("${th('active', 'Active Users', `<span class=\"h-tip inline-flex normal-case\" data-tip=\"Share of cardholders who used the card in the last 6 months\">${ic('ph:info', 'size-4')}</span>`)}${th('holders', 'Cardholders')}",
     "${" + PL + " ? th('holders', 'Cardholders', ' ' + window.EXT.tagP('CL-10.18')) : ''}"),
    ("      <td class=\"${TD}\"><span class=\"font-medium ${dim}\">${k.active}%</span></td>\n      <td class=\"${TD}\"><span class=\"font-medium ${dim}\">${nf(k.holders)}</span></td>",
     "      ${" + PL + " ? `<td class=\"${TD}\"><span class=\"font-medium ${dim}\">${nf(k.holders)}</span></td>` : ''}"),
    # Add card: the bank registers card products by BIN today (LAF-45, LAF-74). The cardholder count is in the delivery plan.
    ("${['Card', 'BIN', 'Network', 'Cardholders'].map(", "${['Card', 'BIN', 'Network'].concat(" + PL + " ? ['Cardholders'] : []).map("),
    ("<td class=\"${TD}\">${netTile(bin)}</td><td class=\"${TD} font-semibold\">${nf(holders)}</td>",
     "<td class=\"${TD}\">${netTile(bin)}</td>${" + PL + " ? `<td class=\"${TD} font-semibold\">${nf(holders)}</td>` : ''}"),
    ("${dlgHead('Validate cardholders', 'Validate the BIN to get the number of qualifying cardholders.', icon)}",
     "${dlgHead('Confirm card product', 'Check the name and BIN before you add the card product.', icon)}"),
    ("      <div class=\"flex items-baseline gap-2\"><p class=\"text-primary-500 text-2xl font-bold\">${nf(n)}</p><p class=\"text-sm font-medium text-grey-100\">Qualifying cardholders</p></div>\n      ${note('Card details cannot be edited. You can only archive the program.')}`;",
     "      ${" + PL + " ? `<div class=\"flex items-baseline gap-2\"><p class=\"text-primary-500 text-2xl font-bold\">${nf(n)}</p><p class=\"text-sm font-medium text-grey-100\">Qualifying cardholders</p>${window.EXT.tagP('CL-10.18')}</div>` : ''}`;"),
    ("'This BIN is already registered to the card program below. Card details cannot be edited.'", "'This BIN is already registered to the card program below.'"),
]
for old, new in orig_patches:
    patch(old, new)
# 2c. Requirement tags (data-req) on original base screens that had none. Each control names only the rows whose answer describes it.
req_patches = [
    # Card Management: the bank keeps its card products by BIN in the bank portal (LAF-45, LAF-46) and updates them (CL-1.5)
    ("${pageHead('Card Management'", "${pageHead('<span data-req=\"LAF-46 CL-1.5\">Card Management</span>'"),
    ("const th = (id, label, extra = '') => `<th class=\"${TH} cursor-pointer select-none\" data-csort=\"${id}\">",
     "const th = (id, label, extra = '') => `<th class=\"${TH} cursor-pointer select-none\" data-csort=\"${id}\"${({ name: ' data-req=\"LAF-74\"', total: ' data-req=\"CL-3.12 CL-3.13\"', live: ' data-req=\"CL-3.12 CL-3.13\"' })[id] || ''}>"),
    ("<th class=\"${TH}\">BIN</th>", "<th class=\"${TH}\" data-req=\"LAF-45 CL-1.3\">BIN</th>"),
    ("<th class=\"${TH}\">Active</th>", "<th class=\"${TH}\" data-req=\"LAF-74 CL-1.5\">Active</th>"),
    ("tracking-[1.5px] ${dim}\">${maskBin(k.bin)}", "tracking-[1.5px] ${dim}\" data-req=\"LAF-45\">${maskBin(k.bin)}"),
    ("data-act=\"archive\" data-card", "data-req=\"LAF-74 CL-1.5\" data-act=\"archive\" data-card"),
    ("data-act=\"add-card\" class=\"${BTN_PRI}\">${ic('ph:plus', 'size-4')} Add New Card</button>`)}", "data-act=\"add-card\" data-req=\"LAF-45 CL-1.5\" class=\"${BTN_PRI}\">${ic('ph:plus', 'size-4')} Add New Card</button>`)}"),
    ("dlgHead('Add card product'", "dlgHead('<span data-req=\"LAF-45 LAF-74\">Add card product</span>'"),
    ("field('First six or eight digits (BIN)'", "field('<span data-req=\"LAF-45 CL-1.3\">First six or eight digits (BIN)</span>'"),
    ("data-act=\"ac-add\"", "data-act=\"ac-add\" data-req=\"LAF-45 CL-1.5\""),
    # Campaign details: the bank approves or rejects with reasons (CL-11.3, LAF-199). Accept & Sign-off is the go/no-go with a reference (OM-11.3).
    ("data-act=\"reject\" class=\"${BTN_DANGER}\">Reject</button>", "data-act=\"reject\" data-req=\"CL-11.3 LAF-199\" class=\"${BTN_DANGER}\">Reject</button>"),
    ("data-act=\"accept\" class=\"${BTN_PRI}\">Accept</button>", "data-act=\"accept\" data-req=\"CL-11.3 OM-11.3 LAF-200\" class=\"${BTN_PRI}\">Accept</button>"),
    ("${badge(c.status)}</div><p class=\"font-semibold text-grey-100\">", "<span data-req=\"OM-1.6\">${badge(c.status)}</span></div><p class=\"font-semibold text-grey-100\">"),
    ("data-act=\"dtab\" data-tab=\"${k}\"", "data-act=\"dtab\" data-tab=\"${k}\"${({ audience: ' data-req=\"CL-11.9 CL-4.1\"', preview: ' data-req=\"OM-1.11\"' })[k] || ''}"),
    ("<h3 class=\"${CARD_H}\">Merchant &amp; Terminal IDs</h3>", "<h3 class=\"${CARD_H}\" data-req=\"CL-2.22 CL-13.7\">Merchant &amp; Terminal IDs</h3>"),
    ("<h3 class=\"${CARD_H}\">Card Products</h3>", "<h3 class=\"${CARD_H}\" data-req=\"CL-3.12 CL-3.13 CL-1.3 OM-5.1\">Card Products</h3>"),
    ("${editable ? `data-act=\"toggle-card\" data-card=\"${k.id}\"` : ''}", "${editable ? `data-act=\"toggle-card\" data-card=\"${k.id}\" data-req=\"CL-3.12\"` : ''}"),
    ("${ic('ph:lock-simple', 'size-3.5')} Locked at acceptance", "<span data-req=\"CL-11.3\">${ic('ph:lock-simple', 'size-3.5')} Locked at acceptance</span>"),
    ("<h3 class=\"${CARD_H}\">Audience</h3>", "<h3 class=\"${CARD_H}\" data-req=\"CL-11.9 CL-4.1\">Audience</h3>"),
    ("<span class=\"text-base font-medium text-grey-100\">eligible cardholders</span>", "<span class=\"text-base font-medium text-grey-100\" data-req=\"CL-11.9\">eligible cardholders</span>"),
    ("const tabPreview = (c) => `<div class=\"${CARD} flex flex-col items-center gap-3 px-6 py-6\">", "const tabPreview = (c) => `<div class=\"${CARD} flex flex-col items-center gap-3 px-6 py-6\" data-req=\"OM-1.11\">"),
    ("data-act=\"accept-confirm\" data-id=\"${c.id}\" class=\"${BTN_PRI}\">", "data-act=\"accept-confirm\" data-id=\"${c.id}\" data-req=\"OM-11.3 CL-11.3\" class=\"${BTN_PRI}\">"),
    ("<label class=\"${LBL}\">Reason</label>", "<label class=\"${LBL}\" data-req=\"LAF-199\">Reason</label>"),
    ("<label class=\"${LBL}\">Note</label>", "<label class=\"${LBL}\" data-req=\"LAF-199\">Note</label>"),
    ("<button type=\"submit\" class=\"${BTN_DANGER}\">Reject &amp; Return</button>", "<button type=\"submit\" data-req=\"CL-11.3 LAF-199\" class=\"${BTN_DANGER}\">Reject &amp; Return</button>"),
]
for old, new in req_patches:
    assert s.count(old) == 1, 'tag hook not unique: ' + old[:80]
    patch(old, new)
# 3. Add-on goes after the HUB script and before the Pulse app script
# Product-owner decisions (12 Nov 2026).
# Decision 3: two caps on the offer terms. Cap per transaction (OM-8.7) and cap per customer for the campaign (CL-3.3).
# Decision 10: the bank selects card programmes (CL-3.13), card products by BIN (CL-3.12), or both, before it accepts (CL-11.3).
po_patches = [
    ("${termTile('ph:identification-card', 'Cap/Cardholder', money(c.cap))}",
     "<span data-req=\"OM-8.7\">${termTile('ph:identification-card', 'Cap per transaction', money((c.capTx || Math.max(5, Math.round(c.cap * 0.4 / 5) * 5))))}</span><span data-req=\"CL-3.3\">${termTile('ph:identification-card', 'Cap per customer for the campaign', money(c.cap))}</span>"),
    ("(UI.sel[c.id] ||= activeCards().map((x) => x.id))", "(UI.sel[c.id] ||= [])"),
    ("'<p class=\"text-grey-60 text-[13px]\">Select which cardholders can redeem this campaign, based on your card products.</p>'",
     "'<p class=\"text-grey-60 text-[13px]\">Choose the programme for this offer, then what it targets: card programmes, card products by BIN, or both.</p>'"),
    ("    ${cardProducts(c)}\n  </div>`;", "    ${cardProducts(c)}\n    ${window.EXT ? window.EXT.campTx(c) : ''}\n  </div>`;"),
    ("id=\"card-products\">${header}${body}${footer}</div>`;", "id=\"card-products\">${header}${window.EXT ? window.EXT.progPicker(c, sel, list, editable) : ''}${body}${footer}</div>`;"),
    ("data-act=\"accept\" data-req=\"CL-11.3 OM-11.3 LAF-200\" class=\"${BTN_PRI}\">Accept</button>",
     "data-act=\"accept\" data-req=\"CL-11.3 OM-11.3 LAF-200\" class=\"${BTN_PRI}\"${(window.EXT ? window.EXT.canAccept(c, selectionOf(c).length) : selectionOf(c).length) ? '' : ' disabled'}>Accept</button>${window.EXT ? window.EXT.acceptHint(c, selectionOf(c).length) : ''}"),
    ("    case 'toggle-card': {", "    case 'toggle-prog': { const sel = selectionOf(c); const live = activeCards().map((k) => k.id); const ids = window.EXT.progCards(a.dataset.prog).filter((id) => live.includes(id)); const all = ids.every((id) => sel.includes(id)); UI.sel[c.id] = all ? sel.filter((x) => !ids.includes(x)) : [...new Set([...sel, ...ids])]; render(); break; }\n    case 'toggle-card': {"),
    ("<tbody id=\"cards-body\">${cardRows()}</tbody>\n      </table></div>\n      ${tableFooter('Card Programs', `${live.length}/${DB.cards.length}`)}\n    </div>",
     "<tbody id=\"cards-body\">${cardRows()}</tbody>\n      </table></div>\n      ${tableFooter('Card Programs', `${live.length}/${DB.cards.length}`)}\n    </div>${window.EXT ? window.EXT.progList() : ''}"),
]
# CLO Manager: merchant campaigns only. Affiliate campaigns moved to their own page, /pulse/affiliate-manager
# (product lead, 13 Nov 2026). That mirrors the split Pulse Admin has between CLO Campaign Requests and the Affiliate Ledger.
# Every user-facing label that said "Campaign Manager" now says "CLO Manager".
for old_lbl, new_lbl in [
    ("${subItem('/pulse/campaign-manager', 'Campaign Manager', r.page !== 'cards')}",
     "${subItem('/pulse/campaign-manager', 'CLO Manager', r.page !== 'cards')}"),
    ("${pageHead('Campaign Manager', 'Review the campaigns Lune sends to your bank, and follow how accepted campaigns perform.')}",
     "${pageHead('CLO Manager', '')}"),
    ("Back to Campaign Manager", "Back to CLO Manager"),
    ("'Campaign Details' : 'Campaign Manager'", "'Campaign Details' : 'CLO Manager'"),
]:
    patch(old_lbl, new_lbl)

# Card Management page: let the page grow so the Card Programmes card sits under the BIN table (two copies of the page in the base).
s = s.replace("return shell(r, `<div class=\"flex h-full flex-col gap-6\">\n    ${pageHead('Card Management'", "return shell(r, `<div class=\"flex flex-col gap-6 pb-8\">\n    ${pageHead('Card Management'")
for old, new in po_patches:
    assert s.count(old) == 1, 'po hook not unique: ' + old[:80]
    patch(old, new)
ids = sorted(k for k in used_ids(ext + ''.join(n for _, n in orig_patches + req_patches + po_patches)) if k in reqs)
sub = {k: reqs[k] for k in ids}
patch("<script>/* LuneHub bank portal, Pulse menu only", "<script>window.RFP_REQS=" + json.dumps(sub, ensure_ascii=False).replace('</', '<\\/') + ";</script><script>" + ext + "</script>\n<script>/* LuneHub bank portal, Pulse menu only")
# 1b. Campaign details: a scheduled campaign gets Change Start Date and Go Live Now (ext.js startActions) (Dennis, 11 Dec 2026)
patch("${window.EXT ? window.EXT.acceptHint(c, selectionOf(c).length) : ''}</div>` : ''}\n    </div>\n    ${statusBar(c)}",
      "${window.EXT ? window.EXT.acceptHint(c, selectionOf(c).length) : ''}</div>` : (window.EXT && window.EXT.startActions ? window.EXT.startActions(c) : '')}\n    </div>\n    ${statusBar(c)}")
# 4. RFP tooltips with only the rows this page names
ids = sorted(k for k in used_ids(ext) if k in reqs)
sub = {k: reqs[k] for k in ids}
# Preview T&C: minimum spend from the campaign (CL-3.5), no fixed sample exclusion line that no answer states
patch("    'Minimum spend of AED 10 per transaction',\n    'Gift card and store credit purchases do not qualify',\n", "    ...((c.desc.match(/Minimum spend AED\\s*([\\d,]+)/) || [])[1] ? [`Minimum spend of AED ${c.desc.match(/Minimum spend AED\\s*([\\d,]+)/)[1]} per transaction`] : []),\n")
patch("</body>", "<script>" + tips + "</script>\n</body>")
patch("<title>", "<title>")
# Real partner data (rfp-work/partner-data/*.json). LuneHub is the bank's view.
# Lune's own margin from a supplier and the raw network commission never reach the bank, so strip them here.
BANK_HIDE = {'yggDiscount', 'discount', 'commission', 'noteInternalOnly', 'promoCodeList'}
def bank_safe(v):
    if isinstance(v, dict):
        return {k: bank_safe(x) for k, x in v.items() if k not in BANK_HIDE}
    if isinstance(v, list):
        return [bank_safe(x) for x in v]
    return v
import glob as _g
partner = {os.path.basename(f)[:-5]: bank_safe(json.load(open(f))) for f in sorted(_g.glob(os.path.join(root, 'rfp-work', 'partner-data', '*.json')))}
s = s.replace('/*PARTNER-DATA*/{}', json.dumps(partner, ensure_ascii=False).replace('</', '<\\/'))
out = os.path.join(root, 'lunehub-rfp.html')
import sys as _s; _s.path.insert(0, os.path.join(root, 'src', '_shared')); import rebrand  # demo merchants -> RFP offer set (13 Nov 2026)
s = rebrand.apply(s, 'lunehub')
open(out, 'w').write(s)
print('built', out, os.path.getsize(out), 'rows', len(sub))
