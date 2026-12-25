/* (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/ */
// Zero-dependency interactive calculators (pure functions exported for Node verification too)
function calcMargin(price, buyerShip, directCost, feePct, fixedFee) {
  const gross = Math.max(0, Number(price) || 0) + Math.max(0, Number(buyerShip) || 0);
  const fee = Math.round((gross * (Math.max(0, Number(feePct) || 0) / 100) + Math.max(0, Number(fixedFee) || 0)) * 100) / 100;
  const profit = Math.round((gross - Math.max(0, Number(directCost) || 0) - fee) * 100) / 100;
  const marginPct = gross > 0 ? (profit / gross) * 100 : 0;
  return { gross, fee, profit, marginPct };
}

function calcReadingPace(goal, finished, daysElapsed) {
  const g = Math.max(1, Math.round(Number(goal) || 0));
  const f = Math.max(0, Math.round(Number(finished) || 0));
  const d = Math.min(365, Math.max(1, Math.round(Number(daysElapsed) || 1)));
  const expected = Math.round(g * (d / 365) * 10) / 10;
  const pace = Math.round((f - expected) * 10) / 10;
  const pct = (f / g) * 100;
  return { expected, pace, pct };
}

function calcSavingsGoal(target, saved, monthsLeft) {
  const t = Math.max(0, Number(target) || 0);
  const s = Math.max(0, Number(saved) || 0);
  const remaining = Math.max(0, Math.round((t - s) * 100) / 100);
  const m = Math.round(Number(monthsLeft) || 0);
  const pct = t > 0 ? Math.min(100, (s / t) * 100) : 0;
  if (m <= 0) return { remaining, monthly: null, pct, expired: true };
  const monthly = remaining === 0 ? 0 : Math.ceil((remaining / m) * 100 - 1e-9) / 100;
  return { remaining, monthly, pct, expired: false };
}

function calcSubAudit(weeklyAmt, monthlyAmt, quarterlyAmt, annualAmt, cancelMonthlyAmt) {
  const wk = Math.max(0, Number(weeklyAmt) || 0);
  const mo = Math.max(0, Number(monthlyAmt) || 0);
  const qtr = Math.max(0, Number(quarterlyAmt) || 0);
  const ann = Math.max(0, Number(annualAmt) || 0);
  const cutMo = Math.max(0, Number(cancelMonthlyAmt) || 0);
  const annualBurn = Math.round((wk * 52 + mo * 12 + qtr * 4 + ann) * 100) / 100;
  const monthlyBurn = Math.round((annualBurn / 12) * 100) / 100;
  const annualSavings = Math.min(annualBurn, Math.round(cutMo * 12 * 100) / 100);
  const postAuditAnnual = Math.round((annualBurn - annualSavings) * 100) / 100;
  return { monthlyBurn, annualBurn, annualSavings, postAuditAnnual };
}

function calcDebtCompare(bal1, apr1, min1, bal2, apr2, min2, extraMo) {
  const r2 = (v) => Math.round(v * 100) / 100;
  const base = [
    { bal: Math.max(0, Number(bal1) || 0), apr: Math.max(0, Number(apr1) || 0) / 100, min: Math.max(0, Number(min1) || 0) },
    { bal: Math.max(0, Number(bal2) || 0), apr: Math.max(0, Number(apr2) || 0) / 100, min: Math.max(0, Number(min2) || 0) },
  ];
  const budget = r2(base[0].min + base[1].min + Math.max(0, Number(extraMo) || 0));
  const sim = (order) => {
    const d = order.map((x) => ({ ...x }));
    let months = 0, interest = 0;
    for (let m = 0; m < 120; m++) {
      if (d[0].bal + d[1].bal <= 0) break;
      months++;
      const ints = d.map((x) => (x.bal <= 0 ? 0 : r2((x.bal * x.apr) / 12)));
      const mins = d.map((x, i) => (x.bal <= 0 ? 0 : Math.min(r2(x.bal + ints[i]), x.min)));
      let pool = Math.max(0, r2(budget - mins[0] - mins[1]));
      for (let i = 0; i < 2; i++) {
        if (d[i].bal <= 0) continue;
        const owedAfterMin = Math.max(0, r2(d[i].bal + ints[i] - mins[i]));
        const ext = Math.min(owedAfterMin, pool);
        pool = Math.max(0, r2(pool - ext));
        d[i].bal = Math.max(0, r2(owedAfterMin - ext));
      }
      interest = r2(interest + ints[0] + ints[1]);
    }
    return { months, interest, remaining: r2(d[0].bal + d[1].bal) };
  };
  const snowOrder = base[0].bal <= base[1].bal ? [base[0], base[1]] : [base[1], base[0]];
  const avalOrder = base[0].apr >= base[1].apr ? [base[0], base[1]] : [base[1], base[0]];
  const snow = sim(snowOrder);
  const aval = sim(avalOrder);
  return {
    snowMonths: snow.months,
    snowInterest: snow.interest,
    avalMonths: aval.months,
    avalInterest: aval.interest,
    interestSaved: r2(snow.interest - aval.interest),
    monthsSaved: snow.months - aval.months,
  };
}

function calcRunway(liquidCash, monthlyEssentials, targetMonths) {
  const cash = Math.max(0, Number(liquidCash) || 0);
  const ess = Math.max(0, Number(monthlyEssentials) || 0);
  const tgtMo = Math.max(1, Math.round(Number(targetMonths) || 6));
  const targetFund = Math.round(ess * tgtMo * 100) / 100;
  const gap = Math.round((cash - targetFund) * 100) / 100;
  const months = ess > 0 ? Math.round((cash / ess) * 100) / 100 : 0;
  return { targetFund, gap, months };
}

function calcFreelanceRate(netTarget, overhead, taxPct, weeks, hrsPerWk, utilPct, marginPct) {
  const net = Math.max(0, Number(netTarget) || 0);
  const ovh = Math.max(0, Number(overhead) || 0);
  const tax = Math.min(0.95, Math.max(0, (Number(taxPct) || 0) / 100));
  const wks = Math.max(1, Number(weeks) || 46);
  const hpw = Math.max(1, Number(hrsPerWk) || 40);
  const util = Math.min(1, Math.max(0.05, (Number(utilPct) || 65) / 100));
  const mgn = Math.max(0, (Number(marginPct) || 0) / 100);
  const preTax = Math.round((net / (1 - tax)) * 100) / 100;
  const grossRev = Math.round((preTax + ovh) * 100) / 100;
  const billHours = Math.round(wks * hpw * util * 100) / 100;
  const breakEven = Math.ceil((grossRev / billHours) * 100 - 1e-9) / 100;
  const targetRate = Math.ceil(breakEven * (1 + mgn) * 100 - 1e-9) / 100;
  const dayRate = Math.round(targetRate * 7 * 100) / 100;
  return { grossRev, billHours, breakEven, targetRate, dayRate };
}

function calcCashStress(openCash, monthlyIn, monthlyOut, revDropPct, expBumpPct) {
  const op = Math.max(0, Number(openCash) || 0);
  const mi = Math.max(0, Number(monthlyIn) || 0);
  const mo = Math.max(0, Number(monthlyOut) || 0);
  const drop = Math.min(100, Math.max(0, Number(revDropPct) || 0)) / 100;
  const bump = Math.max(0, Number(expBumpPct) || 0) / 100;
  const baseEnd = Math.round((op + (mi - mo) * 12) * 100) / 100;
  const stressIn = Math.round(mi * (1 - drop) * 100) / 100;
  const stressOut = Math.round(mo * (1 + bump) * 100) / 100;
  const stressNetMo = Math.round((stressIn - stressOut) * 100) / 100;
  const stressEnd = Math.round((op + stressNetMo * 12) * 100) / 100;
  const runwayMo = stressNetMo < 0 ? Math.round((op / Math.abs(stressNetMo)) * 10) / 10 : null;
  return { baseEnd, stressNetMo, stressEnd, runwayMo };
}

function calcRentalDeal(price, downPct, aprPct, years, monthlyRent, opexPct) {
  const r2 = (v) => Math.round(v * 100) / 100;
  const pr = Math.max(0, Number(price) || 0);
  const dp = Math.min(1, Math.max(0, (Number(downPct) || 0) / 100));
  const apr = Math.max(0, (Number(aprPct) || 0) / 100);
  const yrs = Math.max(1, Math.round(Number(years) || 30));
  const rent = Math.max(0, Number(monthlyRent) || 0);
  const op = Math.min(1, Math.max(0, (Number(opexPct) || 0) / 100));
  const cashIn = r2(pr * dp);
  const loan = r2(pr - cashIn);
  const n = yrs * 12;
  const rm = apr / 12;
  const pmt = loan <= 0 ? 0 : rm === 0 ? r2(loan / n) : r2((loan * (rm * Math.pow(1 + rm, n))) / (Math.pow(1 + rm, n) - 1));
  const moNoi = r2(rent * (1 - op));
  const moCf = r2(moNoi - pmt);
  const capRate = pr > 0 ? Math.round(((moNoi * 12) / pr) * 10000) / 100 : 0;
  const coc = cashIn > 0 ? Math.round(((moCf * 12) / cashIn) * 10000) / 100 : 0;
  return { cashIn, pmt, moNoi, moCf, capRate, coc };
}

function preflightCsv(rawText) {
  const cleanedRaw = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = cleanedRaw.split("\n").filter((ln) => ln.trim().length > 0);
  if (lines.length < 2) {
    return { delimiter: ",", rowsIn: 0, rowsOut: 0, duplicatesRemoved: 0, emptyColsDropped: 0, currencyFixed: 0, piiWarning: false, cleanHeaders: [], previewCsv: "" };
  }
  const first = lines[0];
  const counts = { ",": (first.match(/,/g) || []).length, ";": (first.match(/;/g) || []).length, "\t": (first.match(/\t/g) || []).length };
  let delim = ",";
  if (counts[";"] > counts[delim]) delim = ";";
  if (counts["\t"] > counts[delim]) delim = "\t";

  const parseLine = (line) => {
    const out = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else { inQ = !inQ; }
      } else if (ch === delim && !inQ) {
        out.push(cur.trim().replace(/\s+/g, " "));
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim().replace(/\s+/g, " "));
    return out;
  };

  const piiWarning = /\b\d{3}-\d{2}-\d{4}\b/.test(cleanedRaw) || /\b(?:\d{4}[-\s]?){3}\d{4}\b/.test(cleanedRaw);
  const rawHeaders = parseLine(lines[0]);
  const usedNames = {};
  const normHeaders = rawHeaders.map((h, idx) => {
    let base = h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || `col_${idx + 1}`;
    if (usedNames[base]) {
      usedNames[base] += 1;
      base = `${base}_${usedNames[base]}`;
    } else {
      usedNames[base] = 1;
    }
    return base;
  });

  const dataRows = lines.slice(1).map(parseLine);
  const keepColIdx = [];
  let emptyColsDropped = 0;
  for (let c = 0; c < normHeaders.length; c++) {
    const hasData = dataRows.some((r) => (r[c] || "").trim() !== "");
    if (hasData) keepColIdx.push(c);
    else emptyColsDropped++;
  }

  const seenKeys = new Set();
  const kept = [];
  let duplicatesRemoved = 0;
  let currencyFixed = 0;
  const cleanCurrency = (v) => {
    const mNeg = v.match(/^\(\s*\$?\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*\)$/);
    if (mNeg) { currencyFixed++; return `-${mNeg[1].replace(/,/g, "")}`; }
    const mPos = v.match(/^\$\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)$/);
    if (mPos) { currencyFixed++; return mPos[1].replace(/,/g, ""); }
    return v;
  };

  for (const r of dataRows) {
    const proj = keepColIdx.map((c) => cleanCurrency(r[c] || ""));
    const key = (proj[0] || "").toLowerCase();
    if (key && seenKeys.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    if (key) seenKeys.add(key);
    kept.push(proj);
  }

  const cleanHeaders = keepColIdx.map((c) => normHeaders[c]);
  const esc = (v) => (v.includes(",") || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v);
  const previewLines = [cleanHeaders.join(",")].concat(kept.slice(0, 6).map((r) => r.map(esc).join(",")));
  return {
    delimiter: delim === "\t" ? "tab" : delim,
    rowsIn: dataRows.length,
    rowsOut: kept.length,
    duplicatesRemoved,
    emptyColsDropped,
    currencyFixed,
    piiWarning,
    cleanHeaders,
    previewCsv: previewLines.join("\n"),
  };
}

if (typeof document !== "undefined") {
  const bind = (ids, fn) => {
    const els = ids.map((id) => document.getElementById(id));
    if (els.some((el) => !el)) return;
    const run = () => fn(els.map((el) => el.value));
    els.forEach((el) => el.addEventListener("input", run));
    run();
  };

  bind(["m-price", "m-ship", "m-cost", "m-feepct", "m-fix"], ([p, s, c, fp, fx]) => {
    const r = calcMargin(p, s, c, fp, fx);
    const out = document.getElementById("m-out");
    if (out) {
      const status = r.profit <= 0 ? "Loss / Zero" : r.marginPct < 30 ? "Below 30% Target" : "Healthy (>=30%)";
      out.innerHTML =
        `Gross Order: <strong>$${r.gross.toFixed(2)}</strong> · Est. Fees: <strong>$${r.fee.toFixed(2)}</strong><br>` +
        `Net Profit: <strong>$${r.profit.toFixed(2)}</strong> (${r.marginPct.toFixed(1)}% · ${status})`;
    }
  });

  bind(["r-goal", "r-fin", "r-days"], ([g, f, d]) => {
    const r = calcReadingPace(g, f, d);
    const out = document.getElementById("r-out");
    if (out) {
      const sign = r.pace >= 0 ? "+" : "";
      out.innerHTML =
        `Expected by Day ${Math.min(365, Math.max(1, Math.round(Number(d) || 1)))}: <strong>${r.expected.toFixed(1)} books</strong><br>` +
        `Pace: <strong>${sign}${r.pace.toFixed(1)} books</strong> · Progress: <strong>${r.pct.toFixed(1)}%</strong>`;
    }
  });

  bind(["s-target", "s-saved", "s-months"], ([t, s, m]) => {
    const r = calcSavingsGoal(t, s, m);
    const out = document.getElementById("s-out");
    if (out) {
      const mens = r.expired ? "Fecha vencida" : `$${r.monthly.toFixed(2)} / mes`;
      out.innerHTML =
        `Avance: <strong>${r.pct.toFixed(1)}%</strong> · Falta ahorrar: <strong>$${r.remaining.toFixed(2)}</strong><br>` +
        `Aportación mensual (redondeada arriba): <strong>${mens}</strong>`;
    }
  });

  bind(["sub-wk", "sub-mo", "sub-qtr", "sub-ann", "sub-cut"], ([wk, mo, qtr, ann, cut]) => {
    const r = calcSubAudit(wk, mo, qtr, ann, cut);
    const out = document.getElementById("sub-out");
    if (out) {
      out.innerHTML =
        `Normalized Burn: <strong>$${r.monthlyBurn.toFixed(2)}/mo</strong> (<strong>$${r.annualBurn.toFixed(2)}/yr</strong>)<br>` +
        `12-Mo Cancel Savings: <strong>$${r.annualSavings.toFixed(2)}</strong> · Post-Audit: <strong>$${r.postAuditAnnual.toFixed(2)}/yr</strong>`;
    }
  });

  bind(["d-b1", "d-a1", "d-m1", "d-b2", "d-a2", "d-m2", "d-ex"], ([b1, a1, m1, b2, a2, m2, ex]) => {
    const r = calcDebtCompare(b1, a1, m1, b2, a2, m2, ex);
    const out = document.getElementById("d-out");
    if (out) {
      out.innerHTML =
        `Snowball: <strong>${r.snowMonths} mo</strong> ($${r.snowInterest.toFixed(2)} int) · Avalanche: <strong>${r.avalMonths} mo</strong> ($${r.avalInterest.toFixed(2)} int)<br>` +
        `Avalanche Advantage: <strong>$${r.interestSaved.toFixed(2)} saved</strong> (${r.monthsSaved} mo faster)`;
    }
  });

  bind(["es-cash", "es-ess", "es-tmo"], ([cash, ess, tmo]) => {
    const r = calcRunway(cash, ess, tmo);
    const out = document.getElementById("es-run-out");
    if (out) {
      const sign = r.gap >= 0 ? "+" : "";
      const estado = r.gap >= 0 ? "Superávit" : "Faltante";
      out.innerHTML =
        `Cobertura actual: <strong>${r.months.toFixed(2)} meses</strong> · Meta: <strong>$${r.targetFund.toFixed(2)}</strong><br>` +
        `${estado}: <strong>${sign}$${r.gap.toFixed(2)}</strong>`;
    }
  });

  bind(["fr-net", "fr-ovh", "fr-tax", "fr-wks", "fr-util", "fr-mgn"], ([net, ovh, tax, wks, util, mgn]) => {
    const r = calcFreelanceRate(net, ovh, tax, wks, 40, util, mgn);
    const out = document.getElementById("fr-out");
    if (out) {
      out.innerHTML =
        `Gross Revenue Target: <strong>$${r.grossRev.toFixed(2)}</strong> (${r.billHours.toFixed(0)} billable hrs)<br>` +
        `Break-Even: <strong>$${r.breakEven.toFixed(2)}/hr</strong> · Target: <strong>$${r.targetRate.toFixed(2)}/hr</strong> (Day: <strong>$${r.dayRate.toFixed(2)}</strong>)`;
    }
  });

  bind(["cf-open", "cf-in", "cf-out", "cf-drop", "cf-bump"], ([op, mi, mo, dr, bp]) => {
    const r = calcCashStress(op, mi, mo, dr, bp);
    const out = document.getElementById("cf-res");
    if (out) {
      const rw = r.runwayMo === null ? "Cash-Positive" : `${r.runwayMo.toFixed(1)} mo runway`;
      out.innerHTML =
        `12-Mo Base Ending Cash: <strong>$${r.baseEnd.toFixed(2)}</strong><br>` +
        `Downside Stress Net/Mo: <strong>$${r.stressNetMo.toFixed(2)}</strong> · Year-End: <strong>$${r.stressEnd.toFixed(2)}</strong> (${rw})`;
    }
  });

  bind(["rp-price", "rp-down", "rp-apr", "rp-rent", "rp-opex"], ([pr, dp, apr, rnt, op]) => {
    const r = calcRentalDeal(pr, dp, apr, 30, rnt, op);
    const out = document.getElementById("rp-out");
    if (out) {
      out.innerHTML =
        `Mo. P&amp;I: <strong>$${r.pmt.toFixed(2)}</strong> · Mo. NOI: <strong>$${r.moNoi.toFixed(2)}</strong> · Cash Flow: <strong>$${r.moCf.toFixed(2)}/mo</strong><br>` +
        `Cap Rate: <strong>${r.capRate.toFixed(2)}%</strong> · Cash-on-Cash: <strong>${r.coc.toFixed(2)}%</strong>`;
    }
  });

  const csvIn = document.getElementById("csv-in");
  const csvOut = document.getElementById("csv-out");
  const csvPrev = document.getElementById("csv-prev");
  const renderCsv = () => {
    if (!csvIn || !csvOut) return;
    const r = preflightCsv(csvIn.value);
    const pii = r.piiWarning ? " · <strong>PII Warning: redact SSN/card numbers before sending!</strong>" : " · PII preflight clear";
    csvOut.innerHTML =
      `Detected delimiter: <strong>${r.delimiter}</strong> · Rows: <strong>${r.rowsIn} in &rarr; ${r.rowsOut} clean</strong> (${r.duplicatesRemoved} dupes removed)<br>` +
      `Empty cols dropped: <strong>${r.emptyColsDropped}</strong> · Currency normalized: <strong>${r.currencyFixed}</strong>${pii}`;
    if (csvPrev) csvPrev.textContent = r.previewCsv;
  };
  if (csvIn) {
    csvIn.addEventListener("input", renderCsv);
    const btnShop = document.getElementById("btn-sample-shopify");
    const btnBank = document.getElementById("btn-sample-bank");
    if (btnShop) btnShop.addEventListener("click", () => {
      csvIn.value = " Handle ; Title ; Variant Price ; Unused \nceramic-mug;  Ceramic  Mug ;\"$18.50\";\nCERAMIC-MUG;Ceramic Mug;\"$18.50\";\noak-tray;Oak Tray;\"$1,250.00\";";
      renderCsv();
    });
    if (btnBank) btnBank.addEventListener("click", () => {
      csvIn.value = " Txn ID , Date , Merchant , Amount , Blank \nT-01,2026-12-01,  Coffee  Shop ,\"($4.75)\",\nt-01,2026-12-01,Coffee Shop,\"($4.75)\",\nT-02,2026-12-02,Client Deposit,\"$1,450.00\",";
      renderCsv();
    });
    renderCsv();
  }

  const csvEsIn = document.getElementById("csv-es-in");
  const csvEsOut = document.getElementById("csv-es-out");
  const csvEsPrev = document.getElementById("csv-es-prev");
  const renderCsvEs = () => {
    if (!csvEsIn || !csvEsOut) return;
    const r = preflightCsv(csvEsIn.value);
    const pii = r.piiWarning ? " · <strong>Alerta PII: borra números sensibles antes de enviar.</strong>" : " · Revisión PII limpia";
    csvEsOut.innerHTML =
      `Delimitador detectado: <strong>${r.delimiter}</strong> · Filas: <strong>${r.rowsIn} entrada &rarr; ${r.rowsOut} limpias</strong> (${r.duplicatesRemoved} duplicados eliminados)<br>` +
      `Columnas vacías quitadas: <strong>${r.emptyColsDropped}</strong> · Montos limpiados: <strong>${r.currencyFixed}</strong>${pii}`;
    if (csvEsPrev) csvEsPrev.textContent = r.previewCsv;
  };
  if (csvEsIn) {
    csvEsIn.addEventListener("input", renderCsvEs);
    const bEsShop = document.getElementById("btn-es-shopify");
    const bEsBank = document.getElementById("btn-es-banco");
    if (bEsShop) bEsShop.addEventListener("click", () => {
      csvEsIn.value = " SKU ; Producto ; Precio ; Vacia \ntaza-01;  Taza  Ceramica ;\"$18.50\";\nTAZA-01;Taza Ceramica;\"$18.50\";\nmantel-02;Mantel Lino;\"$1,250.00\";";
      renderCsvEs();
    });
    if (bEsBank) bEsBank.addEventListener("click", () => {
      csvEsIn.value = " Mov ID , Fecha , Comercio , Monto , Extra \nM-01,2026-12-01,  Cafe  Central ,\"($4.75)\",\nm-01,2026-12-01,Cafe Central,\"($4.75)\",\nM-02,2026-12-02,Pago Cliente,\"$1,450.00\",";
      renderCsvEs();
    });
    renderCsvEs();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calcMargin, calcReadingPace, calcSavingsGoal, calcSubAudit, calcDebtCompare, calcRunway, calcFreelanceRate, calcCashStress, calcRentalDeal, preflightCsv };
}
