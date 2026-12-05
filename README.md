# Fraud Flame: browser demo

**Live demo:** https://fraudflame.github.io/fraudflame-demo/

Fraud Flame flags likely account-takeover transfers in simulated mobile-money
data (PaySim). This page runs the fitted gradient-boosted tree model entirely
in the browser, with no server.

- **Single transfer:** score a TRANSFER or CASH_OUT and see whether it would be
  held at the cost-optimal cutoff, with the modeled cost of each outcome.
- **Results:** validation cost by cutoff and held-out test recall/cost.
- English and French.

Built as a team project by:

| Name | GitHub |
|---|---|
| oscar | [@purxuit](https://github.com/purxuit) |
| Michael M. | [@michael-mej](https://github.com/michael-mej) |
| Aly | [@AlyKhreis](https://github.com/AlyKhreis) |
| tonyShlayer | [@tonyShlayer](https://github.com/tonyShlayer) |

## Files

| File | Contents |
|---|---|
| `index.html`, `style.css`, `app.mjs` | Page and UI |
| `engine.mjs` | Feature computation and tree-ensemble scoring |
| `demo-data.mjs` | Exported model trees, cutoff, example transfers and saved evaluation results |
