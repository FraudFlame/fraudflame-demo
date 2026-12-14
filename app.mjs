import demo from "./demo-data.mjs";
import { scoreTransfer, validationAt, withdrawalRatio } from "./engine.mjs?v=9";
import regression from "./regression-results.mjs";

// demo-data.mjs contains the browser model and its evaluation. The regression
// comparison uses the saved offline experiment in regression-results.mjs.

const translations = {
    scoreNav: "Transaction unique", resultsNav: "Résultats", methodNav: "Méthode",
    scoreIntro: "Score de risque et décision de mise en attente pour une transaction PaySim, selon le modèle final et le seuil optimisé selon le coût.",
    transaction: "Transaction", example: "Exemple de transaction",
    type: "Type de transaction", transfer: "Virement", cashOut: "Retrait", amount: "Montant ($)",
    sender: "Solde initial de l’expéditeur ($)", recipient: "Solde initial du bénéficiaire ($)",
    hour: "Heure (0–23)", withdrawalRatio: "Proportion du solde retirée", scoreButton: "Évaluer la transaction", result: "Résultat",
    historyCount: "Transactions de l’expéditeur dans les 24 heures précédentes",
    historyNote: "Facultatif. La valeur par défaut est 0. Cette variable a un effet nul sur le score du modèle actuel.",
    riskScore: "Score de risque", cutoff: "Seuil", amountResult: "Montant",
    scoreNote: "Le score de risque est une sortie du modèle sur une échelle de 0 à 1, et non une probabilité calibrée.",
    whatIf: "Essayer un autre seuil", reset: "Rétablir", cost: "Coût modélisé", outcome: "Résultat réel",
    held: "Si retenue", released: "Si autorisée", legitimate: "Légitime", fraudulent: "Frauduleuse",
    validation: "Jeu de validation, seuil choisi ici", test: "Jeu de test tenu à l’écart",
    approach: "Approche", caught: "Fraudes détectées", falseHolds: "Mises en attente injustifiées",
    modelSelection: "Choix du modèle", selectionCost: "Coût modélisé sur le jeu de test",
    classifier: "Classifieur", regressor: "Régression du montant perdu", regression: "Régression",
    selectionDecision: "Nous avons retenu le classifieur", metric: "Mesure",
    falseHoldRate: "Taux de mises en attente injustifiées",
    methodIntro: "Comment le modèle a été entraîné, comment le seuil a été choisi et comment les coûts sont comptés.",
    mData: "Données", mSplit: "Découpage", mModel: "Modèle", mFeatures: "Variables utilisées", mRule: "Règle de décision",
    mCosts: "Coûts", term: "Automne 2026"
};

const policies = ["release_all", "paysim_flag", "d2", "d3"];
const dynamic = {
    en: {
        hold: "Hold for review", release: "Release",
        pending: "Inputs changed. Press “Score transfer” to rescore.",
        invalid: "Enter amounts within the supported range.",
        badMoney: "Enter a non-negative number with a period as the decimal separator, e.g. 154227.91.",
        badHour: "Enter a whole hour from 0 to 23.",
        badHistory: "Enter a non-negative whole number of transfers.",
        approaches: ["Release all (no screening)", "Existing rule (transfers > $200,000)",
            "Original classifier, 1% validation false hold cutoff", "Current classifier, cost-optimized cutoff"],
        examples: demo.examples.map(example => example.label),
        validationAlt: "Modeled validation cost by cutoff, on a logarithmic dollar scale.",
        chosen: "Chosen cutoff", slider: "Slider", sliderAt: "At slider cutoff", cutoffWord: "cutoff", caught: "fraud caught", falseHolds: "false holds",
        costAxis: "Modeled cost (log scale)", cutoffAxis: "Cutoff",
        takeaway: (cutoff, caught, total, fh, testRecall, testCost, ruleCost) =>
            `At the cost-optimized cutoff of ${cutoff}, the model catches ${caught} of ${total} validation frauds with ${fh} false holds; on the held-out test period it catches ${testRecall} of fraud at a modeled cost of ${testCost}, against ${ruleCost} for the existing rule.`,
        testNote: (n, fraud) => `Held-out test period: ${n} transfers, ${fraud} of them fraudulent. False holds are legitimate transfers held for review.`,
        selectionRates: "Held-out test rates",
        selectionTakeaway: extraCost => `Regression cost ${extraCost} more in the simulation, caught fewer frauds, and held more legitimate transfers.`,
        selectionNote: (validationRate, cap) => `Both models used the same features. Regression predicted the loss from releasing a transfer. Its false hold rate was ${validationRate} on validation under the ${cap} cap, then exceeded the cap on the holdout.`,
        costNote: (legit, fraud, rate) => `Costs come from the team’s cost table: a false hold costs ${legit} plus ${rate} of the amount (customer friction and analyst review); a caught fraud costs ${fraud} plus ${rate} (review and account recovery); a missed fraud costs the full amount, which is reimbursed.`,
        mData: "PaySim simulated mobile-money transfers, TRANSFER and CASH_OUT only.",
        mSplit: (v, t) => `By time: validation (${v} transfers) and test (${t} transfers) both come after the training period.`,
        mModel: (depth, rounds) => `Gradient-boosted trees (scikit-learn HistGradientBoostingClassifier), max depth ${depth}, ${rounds} boosting rounds, class-balanced weights.`,
        featureLabels: {
            withdraw_amount_to_balance_ratio: "withdrawal-to-balance ratio", hour_of_day: "hour of day",
            amount: "transfer amount", oldbalanceOrg: "sender opening balance", oldbalanceDest: "recipient opening balance",
            is_transfer_or_cashout: "transaction type", tx_count_last_24h: "sender’s transfer count over the last 24 hours"
        },
        mRule: cutoff => `Hold if risk score ≥ cutoff. The cutoff (${cutoff}) minimizes total modeled cost on validation, holding at most 1% of legitimate transfers.`,
        mCosts: (legitHold, fraudHold, rate, zero) => `Legitimate released ${zero}; legitimate held ${legitHold} + ${rate} of amount; fraud held ${fraudHold} + ${rate} of amount; fraud released: full amount.`
    },
    fr: {
        hold: "Retenir pour vérification", release: "Autoriser",
        pending: "Données modifiées. Cliquez sur « Évaluer la transaction » pour réévaluer.",
        invalid: "Saisissez des montants dans la plage prise en charge.",
        badMoney: "Saisissez un nombre positif avec une virgule comme séparateur décimal, p. ex. 154227,91.",
        badHour: "Saisissez une heure entière de 0 à 23.",
        badHistory: "Saisissez un nombre entier de transactions supérieur ou égal à zéro.",
        approaches: ["Tout autoriser (aucun filtrage)", "Règle existante (virements > 200 000 $)",
            "Classifieur initial, seuil à 1 % de faux positifs en validation", "Classifieur actuel, seuil optimisé selon le coût"],
        examples: demo.examples.map(example => example.labelFr),
        validationAlt: "Coût modélisé en validation selon le seuil, sur une échelle logarithmique en dollars.",
        chosen: "Seuil retenu", slider: "Curseur", sliderAt: "Au seuil du curseur", cutoffWord: "seuil", caught: "fraudes détectées", falseHolds: "mises en attente injustifiées",
        costAxis: "Coût modélisé (échelle log.)", cutoffAxis: "Seuil",
        takeaway: (cutoff, caught, total, fh, testRecall, testCost, ruleCost) =>
            `Au seuil optimisé selon le coût (${cutoff}), le modèle détecte ${caught} des ${total} fraudes de validation avec ${fh} de mises en attente injustifiées; sur la période de test, il détecte ${testRecall} des fraudes pour un coût modélisé de ${testCost}, contre ${ruleCost} pour la règle existante.`,
        testNote: (n, fraud) => `Période de test : ${n} transactions, dont ${fraud} frauduleuses. Une mise en attente injustifiée est une transaction légitime retenue pour vérification.`,
        selectionRates: "Taux sur le jeu de test",
        selectionTakeaway: extraCost => `Dans la simulation, la régression a coûté ${extraCost} de plus, détecté moins de fraudes et retenu davantage de transactions légitimes.`,
        selectionNote: (validationRate, cap) => `Les deux modèles ont utilisé les mêmes variables. La régression estimait la perte liée à l’autorisation d’une transaction. Son taux de mises en attente injustifiées était de ${validationRate} en validation, sous la limite de ${cap}, qu’il a dépassée sur le jeu de test.`,
        costNote: (legit, fraud, rate) => `Les coûts proviennent de la table de coûts de l’équipe : une mise en attente injustifiée coûte ${legit} plus ${rate} du montant (désagrément pour le client et vérification par un analyste); une fraude détectée coûte ${fraud} plus ${rate} (vérification et récupération du compte); une fraude manquée coûte le montant total, remboursé au client.`,
        mData: "Transactions mobiles simulées PaySim, types TRANSFER et CASH_OUT seulement.",
        mSplit: (v, t) => `Chronologique : la validation (${v} transactions) et le test (${t} transactions) suivent la période d’entraînement.`,
        mModel: (depth, rounds) => `Arbres à gradient boosting (HistGradientBoostingClassifier de scikit-learn), profondeur maximale ${depth}, ${rounds} itérations, pondération équilibrée des classes.`,
        featureLabels: {
            withdraw_amount_to_balance_ratio: "proportion du solde retirée", hour_of_day: "heure de la journée",
            amount: "montant de la transaction", oldbalanceOrg: "solde initial de l’expéditeur", oldbalanceDest: "solde initial du bénéficiaire",
            is_transfer_or_cashout: "type de transaction", tx_count_last_24h: "nombre de transactions de l’expéditeur sur 24 heures"
        },
        mRule: cutoff => `Retenir si le score de risque ≥ seuil. Le seuil (${cutoff}) minimise le coût modélisé total en validation, en retenant au plus 1 % des transactions légitimes.`,
        mCosts: (legitHold, fraudHold, rate, zero) => `Légitime autorisée ${zero}; légitime retenue ${legitHold} + ${rate} du montant; fraude retenue ${fraudHold} + ${rate} du montant; fraude autorisée : montant total.`
    }
};

const el = id => document.getElementById(id);
const contentLabels = [...document.querySelectorAll("[data-text]")].map(node => [node, node.textContent]);
const scoreInput = el("hold-cutoff");
const validationInput = el("validation-cutoff");
const pages = { "#score": "score-page", "#results": "results-page", "#method": "method-page" };
let lang = "en";
let cutoff = demo.holdCutoff;
let validationCutoff = demo.holdCutoff;
let lastScore = null;
let scoreState = "scored"; // "scored" | "pending" | "invalid"

const locale = () => lang === "fr" ? "fr-CA" : "en-CA";
const dollars = (amount, digits = 2) => new Intl.NumberFormat(locale(), { style: "currency", currency: "CAD",
    currencyDisplay: "narrowSymbol", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount);
const number = value => new Intl.NumberFormat(locale()).format(value);
// Risk scores and cutoffs: always a 3-digit decimal, never a percentage.
const decimal = (value, digits = 3) => new Intl.NumberFormat(locale(), {
    minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const pct = (value, digits = 2) => new Intl.NumberFormat(locale(), { style: "percent",
    maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
const ratePct = value => new Intl.NumberFormat(locale(), { style: "percent", maximumFractionDigits: 3 }).format(value);
const compactCost = (amount, digits = 2) => {
    if (amount < 1000) return dollars(amount, 0);
    const [unit, scale] = amount >= 1e9 ? [lang === "fr" ? "G$" : "B", 1e9]
        : (amount >= 1e6 ? [lang === "fr" ? "M$" : "M", 1e6] : [lang === "fr" ? "k$" : "K", 1e3]);
    const value = new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(amount / scale);
    return lang === "fr" ? value + " " + unit : "$" + value + unit;
};

// Model facts counted from the exported trees themselves.
const treeDepth = (tree, index = 0) => tree[index].length === 1 ? 0
    : 1 + Math.max(treeDepth(tree, tree[index][2]), treeDepth(tree, tree[index][3]));
const splitInputs = new Set();
for (const tree of demo.model.trees) {
    for (const node of tree) {
        if (node.length > 1) splitInputs.add(node[0]);
    }
}
const modelFacts = {
    depth: Math.max(...demo.model.trees.map(tree => treeDepth(tree))),
    rounds: demo.model.trees.length,
    features: demo.model.featureNames.filter((_, index) => splitInputs.has(index))
};

// Inputs are plain text fields that the page formats and parses itself, so the decimal
// separator follows the page language (EN 154227.91, FR 154227,91), not the browser locale.
const moneyFields = ["amount", "sender", "recipient"];
const numberFields = [...moneyFields, "hour", "history-count"];

function formatInput(value, language = lang) {
    const text = String(value);
    return language === "fr" ? text.replace(".", ",") : text;
}

// Returns a number, or NaN if the text is not in the given language's format.
function parseInput(text, language = lang) {
    const compact = text.trim().replace(/[\s\u00a0\u202f]/g, "");
    if (language === "fr") {
        return /^\d+(,\d+)?$/.test(compact) ? Number(compact.replace(",", ".")) : NaN;
    }
    // EN: optional comma thousands separators, period decimal separator.
    if (/^\d+(\.\d+)?$/.test(compact)) return Number(compact);
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(compact)) return Number(compact.replace(/,/g, ""));
    return NaN;
}

function readInputs() {
    const text = dynamic[lang];
    const values = {};
    for (const id of numberFields) {
        const input = el(id);
        const optionalHistory = id === "history-count";
        const value = optionalHistory && !input.value.trim() ? 0 : parseInput(input.value);
        let error = Number.isFinite(value) && value >= 0 ? "" : text.badMoney;
        if (id === "hour") {
            error = Number.isInteger(value) && value >= 0 && value <= 23 ? "" : text.badHour;
        } else if (optionalHistory) {
            error = Number.isSafeInteger(value) && value >= 0 ? "" : text.badHistory;
        }
        input.setCustomValidity(error);
        values[id] = error ? NaN : value;
    }
    return values;
}

function fillExample(index) {
    const tx = demo.examples[index].input; // stored as numbers in demo-data.mjs
    el("type").value = tx.type;
    el("amount").value = formatInput(tx.amount);
    el("sender").value = formatInput(tx.oldbalanceOrg);
    el("recipient").value = formatInput(tx.oldbalanceDest);
    el("hour").value = formatInput(tx.step % 24);
    el("history-count").value = el("history-count").defaultValue;
    numberFields.forEach(id => el(id).setCustomValidity(""));
}

function score() {
    const values = readInputs();
    if (!el("transfer-form").reportValidity()) return;
    const tx = {
        type: el("type").value, step: values.hour, amount: values.amount,
        oldbalanceOrg: values.sender, oldbalanceDest: values.recipient,
        txCountLast24h: values["history-count"]
    };
    try {
        lastScore = { value: scoreTransfer(demo.model, tx), amount: tx.amount };
        scoreState = "scored";
    } catch {
        lastScore = null;
        scoreState = "invalid";
    }
    renderScore();
}

function markStale() {
    lastScore = null;
    scoreState = "pending";
    renderScore();
}

function renderScore() {
    const text = dynamic[lang];
    scoreInput.value = cutoff;
    el("hold-cutoff-value").textContent = decimal(cutoff);
    el("cutoff-value").textContent = decimal(cutoff);
    el("gauge-cutoff-label").textContent = text.cutoffWord + " " + decimal(cutoff);
    el("gauge-mid").textContent = decimal(0.5, 1);
    el("reset-cutoff").disabled = cutoff === demo.holdCutoff;
    const gauge = el("gauge");
    gauge.style.setProperty("--cutoff", String(100 * cutoff) + "%");
    gauge.classList.toggle("pending", !lastScore);

    const decision = el("decision");
    if (lastScore) {
        const held = lastScore.value >= cutoff;
        decision.className = "decision " + (held ? "hold" : "release");
        el("decision-text").textContent = held ? text.hold : text.release;
        el("score-value").textContent = decimal(lastScore.value);
        el("amount-value").textContent = dollars(lastScore.amount);
        gauge.style.setProperty("--score", String(100 * lastScore.value) + "%");
    } else {
        decision.className = "decision " + scoreState;
        el("decision-text").textContent = scoreState === "invalid" ? text.invalid : text.pending;
        el("score-value").textContent = "—";
        el("amount-value").textContent = "—";
    }

    const amount = parseInput(el("amount").value);
    const senderBalance = parseInput(el("sender").value);
    const valid = Number.isFinite(amount) && amount >= 0;
    el("withdrawal-ratio").textContent = valid && Number.isFinite(senderBalance)
        ? pct(withdrawalRatio(amount, senderBalance), 2) : "—";
    el("hold-legit").textContent = valid ? dollars(demo.legitimateHoldFee + demo.holdRate * amount) : "—";
    el("hold-fraud").textContent = valid ? dollars(demo.fraudHoldFee + demo.holdRate * amount) : "—";
    el("release-legit").textContent = valid ? dollars(0) : "—";
    el("release-fraud").textContent = valid ? dollars(amount) : "—";
}

function svgElement(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderValidation() {
    const text = dynamic[lang];
    const { validation, validation_sweep: sweep } = demo.evaluation;
    validationInput.value = validationCutoff;
    const selected = validationAt(sweep, validationCutoff);
    const chosen = validationAt(sweep, demo.holdCutoff);
    el("validation-selected").textContent = decimal(selected.cutoff);
    el("validation-readout").textContent = text.sliderAt + " " + decimal(selected.cutoff) + ": " + [
        dollars(selected.cost, 0),
        number(selected.caught) + "/" + number(validation.fraud_count) + " " + text.caught,
        pct(selected.falseHolds / validation.legit_count) + " " + text.falseHolds
    ].join(" · ");

    const svg = el("validation-chart");
    svg.replaceChildren();
    svg.setAttribute("aria-label", text.validationAlt);
    const width = Math.max(300, Math.round(svg.getBoundingClientRect().width) || 760);
    const height = 360;
    const narrow = width < 560;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const m = { top: 32, right: 8, bottom: 48, left: narrow ? 48 : 64 };
    const lo = Math.floor(Math.log10(Math.min(...sweep.cost)));
    const hi = Math.ceil(Math.log10(Math.max(...sweep.cost)));
    const x = ratio => m.left + ratio * (width - m.left - m.right);
    const y = cost => height - m.bottom - (Math.log10(cost) - lo) * (height - m.top - m.bottom) / (hi - lo);

    for (let power = lo; power <= hi; power += 1) {
        svg.append(svgElement("line", { x1: x(0), x2: x(1), y1: y(10 ** power), y2: y(10 ** power), class: "gridline" }));
        svg.append(svgElement("text", { x: m.left - 8, y: y(10 ** power) + 4, "text-anchor": "end", class: "axis-text" },
            compactCost(10 ** power, 0)));
    }
    const step = narrow ? 0.25 : 0.1;
    for (let tick = 0; tick <= 1.0001; tick += step) {
        svg.append(svgElement("text", { x: x(tick), y: height - m.bottom + 20, "text-anchor": "middle", class: "axis-text" },
            decimal(tick, narrow ? 2 : 1)));
    }
    svg.append(svgElement("text", { x: 0, y: 12, class: "axis-title" }, text.costAxis));
    svg.append(svgElement("text", { x: x(1), y: height - 4, "text-anchor": "end", class: "axis-title" }, text.cutoffAxis));

    // Chosen cutoff: dashed vertical line.
    const cx = x(chosen.cutoff), cy = y(chosen.cost);
    svg.append(svgElement("line", { x1: cx, x2: cx, y1: m.top, y2: height - m.bottom, class: "chosen-line" }));

    const shape = sweep.cutoff.map((ratio, index) =>
        (index === 0 ? "M" : "L") + x(ratio).toFixed(2) + " " + y(sweep.cost[index]).toFixed(2)).join(" ");
    svg.append(svgElement("path", { d: shape, class: "chart-curve" }));

    // Direct label next to the chosen dot, in the empty space above-left of it.
    const lines = narrow
        ? [text.chosen + " " + decimal(chosen.cutoff),
           number(chosen.caught) + "/" + number(validation.fraud_count) + " " + text.caught,
           pct(chosen.falseHolds / validation.legit_count) + " " + text.falseHolds]
        : [text.chosen + " " + decimal(chosen.cutoff),
           number(chosen.caught) + "/" + number(validation.fraud_count) + " " + text.caught + " · "
               + pct(chosen.falseHolds / validation.legit_count) + " " + text.falseHolds];
    const bg = svgElement("rect", { class: "annotation-bg" });
    svg.append(bg);
    const tx = cx - 12;
    // Desktop: just above-left of the dot. Narrow: in the empty top band, with a leader to the dot.
    const baseY = narrow ? m.top + 20 : cy - 36 - 16 * (lines.length - 1);
    if (narrow) svg.append(svgElement("line", { x1: cx, x2: cx, y1: m.top + 4, y2: cy - 6, class: "leader" }));
    const label = svgElement("text", { x: tx, y: baseY, "text-anchor": "end", class: "annotation" });
    lines.forEach((line, i) => label.append(svgElement("tspan", { x: tx, dy: i ? 16 : 0, class: i ? "" : "lead" }, line)));
    svg.append(label);
    const box = label.getBBox();
    const shift = Math.max(0, m.left + 4 - box.x);
    if (shift) label.setAttribute("transform", `translate(${shift} 0)`);
    Object.entries({ x: box.x + shift - 4, y: box.y - 2, width: box.width + 8, height: box.height + 4 })
        .forEach(([key, value]) => bg.setAttribute(key, value));

    svg.append(svgElement("circle", { cx, cy, r: 5, class: "chosen-dot" }));
    if (selected.cutoff !== chosen.cutoff) {
        // The open circle is the slider position on the same validation curve; label it directly.
        const sx = x(selected.cutoff), sy = y(selected.cost);
        // Above the marker, on the side where the curve is lower (right of the minimum for low cutoffs).
        const right = selected.cutoff < 0.5;
        const sbg = svgElement("rect", { class: "annotation-bg" });
        svg.append(sbg);
        const slabel = svgElement("text", { x: right ? sx + 8 : sx - 8, y: sy - 16, "text-anchor": right ? "start" : "end",
            class: "annotation" }, text.slider + " " + decimal(selected.cutoff));
        svg.append(slabel);
        const sb = slabel.getBBox();
        Object.entries({ x: sb.x - 3, y: sb.y - 1, width: sb.width + 6, height: sb.height + 2 })
            .forEach(([key, value]) => sbg.setAttribute(key, value));
        svg.append(svgElement("circle", { cx: sx, cy: sy, r: 4.5, class: "selected-dot" }));
    }
}

function renderTest() {
    const text = dynamic[lang];
    const rows = demo.evaluation.test;
    const best = policies.reduce((a, b) => rows[b].cost < rows[a].cost ? b : a);
    const body = el("test-table");
    body.replaceChildren();
    policies.forEach((key, index) => {
        const item = rows[key];
        const row = document.createElement("tr");
        if (key === best) row.className = "best";
        const name = document.createElement("th");
        name.scope = "row";
        name.textContent = text.approaches[index];
        row.append(name);
        const cells = [
            [number(item.caught), pct(item.recall, 1)],
            [number(item.false_holds), pct(item.false_holds / item.legit_count)],
            [null, dollars(item.cost, 0)]
        ];
        for (const [sub, main] of cells) {
            const cell = document.createElement("td");
            if (sub) {
                const span = document.createElement("span");
                span.className = "sub";
                span.textContent = sub;
                cell.append(span);
            }
            cell.append(main);
            row.append(cell);
        }
        body.append(row);
    });
}

function renderSelection() {
    const text = dynamic[lang];
    const classifier = demo.evaluation.test.d3;
    const candidate = regression.test;
    const tickSize = Math.ceil(Math.max(classifier.cost, candidate.cost) / 3e6) * 1e6;
    for (const [id, result] of [["classifier", classifier], ["regressor", candidate]]) {
        el(`${id}-cost`).textContent = compactCost(result.cost);
        el(`${id}-bar`).style.width = `${100 * result.cost / (3 * tickSize)}%`;
        el(`${id}-recall`).textContent = pct(result.recall);
        el(`${id}-holds`).textContent = pct(result.false_holds / result.legit_count);
    }
    const ticks = Array.from({ length: 4 }, (_, index) => {
        const tick = document.createElement("span");
        tick.textContent = compactCost(index * tickSize, 0);
        return tick;
    });
    el("selection-scale").replaceChildren(...ticks);
    el("selection-rates").setAttribute("aria-label", text.selectionRates);
    el("selection-takeaway").textContent = text.selectionTakeaway(compactCost(candidate.cost - classifier.cost));
    el("selection-note").textContent = text.selectionNote(pct(regression.validationFalseHoldRate), pct(0.01, 0));
}

function renderCopy() {
    const text = dynamic[lang];
    const { validation, test } = demo.evaluation;
    const validationCount = number(validation.fraud_count + validation.legit_count);
    const testCount = number(test.d3.fraud_count + test.d3.legit_count);
    const rate = ratePct(demo.holdRate);
    const legitHold = dollars(demo.legitimateHoldFee, 0), fraudHold = dollars(demo.fraudHoldFee, 0);
    el("results-takeaway").textContent = text.takeaway(decimal(demo.holdCutoff), number(validation.caught),
        number(validation.fraud_count), pct(validation.false_holds / validation.legit_count),
        pct(test.d3.recall, 1), compactCost(test.d3.cost), compactCost(test.paysim_flag.cost));
    el("test-note").textContent = text.testNote(testCount, number(test.d3.fraud_count));
    el("cost-note").textContent = text.costNote(legitHold, fraudHold, rate);
    el("m-data").textContent = text.mData;
    el("m-split").textContent = text.mSplit(validationCount, testCount);
    el("m-model").textContent = text.mModel(modelFacts.depth, modelFacts.rounds);
    const featureLabels = modelFacts.features.map(name => text.featureLabels[name] ?? name);
    el("m-features").textContent = new Intl.ListFormat(locale()).format(featureLabels);
    el("m-rule").textContent = text.mRule(decimal(demo.holdCutoff));
    el("m-costs").textContent = text.mCosts(legitHold, fraudHold, rate, dollars(0, 0));
}

function navigate() {
    const hash = pages[location.hash] ? location.hash : "#score";
    for (const [key, id] of Object.entries(pages)) el(id).hidden = key !== hash;
    document.querySelectorAll("nav a").forEach(link => {
        if (link.hash === hash) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    if (hash === "#results") renderValidation();
}

function setLanguage(value) {
    const typed = numberFields.map(id => [id, parseInput(el(id).value, lang)]);
    lang = value;
    for (const [id, number] of typed) if (Number.isFinite(number)) el(id).value = formatInput(number);
    document.documentElement.lang = lang;
    for (const [node, english] of contentLabels) {
        node.textContent = lang === "fr" ? translations[node.dataset.text] : english;
    }
    document.querySelectorAll("[data-lang]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
    document.querySelector(".languages").setAttribute("aria-label", lang === "fr" ? "Langue" : "Language");
    const selectedExample = el("example").value || "0";
    el("example").replaceChildren(...dynamic[lang].examples.map((name, index) => new Option(name, index)));
    el("example").value = selectedExample;
    renderCopy();
    renderScore();
    renderTest();
    renderSelection();
    navigate();
}

el("transfer-form").addEventListener("submit", event => { event.preventDefault(); score(); });
// Only manual edits to an input mark the result stale.
el("transfer-form").addEventListener("input", event => {
    if (event.target.id === "example") return;
    event.target.setCustomValidity?.("");
    markStale();
});
// Choosing an example fills every input and scores it immediately.
el("example").addEventListener("change", event => { fillExample(Number(event.target.value)); score(); });
scoreInput.addEventListener("input", () => { cutoff = scoreInput.valueAsNumber; renderScore(); });
el("reset-cutoff").addEventListener("click", () => { cutoff = demo.holdCutoff; renderScore(); });
validationInput.addEventListener("input", () => { validationCutoff = validationInput.valueAsNumber; renderValidation(); });
document.querySelectorAll("[data-lang]").forEach(button => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang));
});
window.addEventListener("hashchange", navigate);
window.addEventListener("resize", () => { if (!el("results-page").hidden) renderValidation(); });
document.fonts?.ready.then(() => { if (!el("results-page").hidden) renderValidation(); });

// On load: select the first example, fill every input, and score it immediately.
setLanguage("en");
el("example").value = "0";
fillExample(0);
score();
