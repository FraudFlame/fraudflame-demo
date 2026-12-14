export function withdrawalRatio(amount, senderBalance) {
    return Math.fround(senderBalance > 0 ? Math.min(amount / senderBalance, 1) : 1);
}

export function scoreTransfer(model, tx) {
    const inputs = {
        is_transfer_or_cashout: 1,
        tx_count_last_24h: tx.txCountLast24h ?? 0,
        withdraw_amount_to_balance_ratio: withdrawalRatio(tx.amount, tx.oldbalanceOrg),
        hour_of_day: tx.step % 24,
        amount: tx.amount,
        oldbalanceOrg: Math.fround(tx.oldbalanceOrg),
        oldbalanceDest: Math.fround(tx.oldbalanceDest)
    };
    if (!["TRANSFER", "CASH_OUT"].includes(tx.type)) throw new Error("Unsupported transaction");
    const values = model.featureNames.map(name => inputs[name]);
    if (!values.every(Number.isFinite)) throw new Error("Invalid model input");

    let logOdds = model.baseline;
    for (const tree of model.trees) {
        let node = tree[0];
        while (node.length > 1) {
            const [feature, threshold, left, right] = node;
            node = tree[values[feature] <= threshold ? left : right];
        }
        logOdds += node[0];
    }
    return 1 / (1 + Math.exp(-logOdds));
}

export function validationAt(sweep, cutoff) {
    let index = 0;
    for (let i = 1; i < sweep.cutoff.length; i += 1) {
        if (Math.abs(sweep.cutoff[i] - cutoff) < Math.abs(sweep.cutoff[index] - cutoff)) index = i;
    }
    return {
        cutoff: sweep.cutoff[index],
        cost: sweep.cost[index],
        caught: sweep.caught[index],
        falseHolds: sweep.false_holds[index]
    };
}
