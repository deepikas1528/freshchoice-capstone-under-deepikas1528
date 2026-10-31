export function requirements(orders){const totals={};for(const o of orders)for(const l of o.items)for(const i of l.ingredients)totals[i.name]=(totals[i.name]||0)+i.grams*l.servings;return totals;}
