# Docs

| Doc | What it holds |
| --- | --- |
| [product.md](product.md) | Product brief: the problem, who it's for, principles, domain concepts, non-goals. **Fill this in first.** |
| [as-built.md](as-built.md) | What the spec asks for vs what the code ships, and what is deferred. |
| [architecture.md](architecture.md) | How the app is built: stack, request paths, product ↔ code mapping. |
| [decisions.md](decisions.md) | Resolved engineering and product decisions (`D-###`) and open ones (`OD-###`). |
| [template-setup.md](template-setup.md) | One-time setup for a new app made from the template: names, AWS, Expo, GitHub. |

Agents read these through [`AGENTS.md`](../AGENTS.md) and the rules in [`.cursor/rules/`](../.cursor/rules/). Keep [`as-built.mdc`](../.cursor/rules/as-built.mdc) and [`product-context.mdc`](../.cursor/rules/product-context.mdc) in step with `as-built.md` and `product.md`: the rules are the short version agents always load.
