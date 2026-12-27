export { createMine } from "./miner.js";
export function demo(render) {
  const roles =
    "po,architect,infra,dev-ux,dev-frontend,dev-backend,dev-database,reviewer,security,qa,deploy".split(
      ",",
    );
  const specs = [
    "Project foundation",
    "Booking API",
    "Payments",
    "Checkout",
    "Cancellations",
  ].map((title, i) => ({ title, id: "SP-00" + (i + 1), order: i + 1 }));
  const route = [
    0, 1, 2, 7, 5, 4, 7, 8, 9, 3, 4, 5, 8, 5, 7, 9, 4, 3, 9, 5, 4, 8, 9, 10, 10,
  ];
  const events = [];
  let step = -1,
    elapsed = 0,
    last = performance.now();
  function show(i) {
    if (step === i) return;
    if (i === 0) events.length = 0;
    step = i;
    const n = [4, 9, 16, 19, 23].filter((k) => i >= k).length;
    const ref = specs[Math.min(n, 4)].id,
      who = roles[route[i]];
    const agents = {},
      entries = [];
    roles.forEach((id, j) => {
      const active =
        (i === 10 && j !== 10 && j !== 6) ||
        id === who ||
        (i < 2 && j < 2) ||
        ([4, 5, 10, 11, 16, 19, 20].includes(i) && [3, 4, 5].includes(j)) ||
        ([7, 8, 14, 18, 21, 22].includes(i) && [7, 8, 9].includes(j));
      const done = route.slice(Math.max(0, i - 3), i).includes(j);
      agents[id] = {
        status:
          i === 24
            ? "done"
            : active
              ? "working"
              : i === 12 && j === 5
                ? "blocked"
                : done
                  ? "done"
                  : "idle",
        doing: active ? specs[Math.min(n, 4)].title : "",
      };
      if (done || active)
        entries.push({
          agent: id,
          ref,
          tokens: i === 13 && id === who ? 87000 : 12000 + 1900 * i,
        });
    });
    if (i)
      events.push({
        from: roles[route[i - 1]],
        to: who,
        ref,
        text:
          i === 13
            ? "Fix duplicate charges"
            : i === 24
              ? "Product delivered"
              : specs[Math.min(n, 4)].title,
      });
    render({
      project: "Barber Booking · Demo",
      phase: i === 24 ? "delivered" : who,
      cycle: "1",
      spec: ref,
      team: roles.filter((id) => id !== "dev-database").join(","),
      agents,
      events: [...events],
      cost: { limitSpec: 100000, limitTotal: 1500000, entries },
      specs: specs.map((s, j) => ({
        ...s,
        status: j < n ? "accepted" : j === n ? "in progress" : "pending",
      })),
      findings:
        i === 12
          ? [
              {
                from: "security",
                to: "dev-backend",
                ref,
                summary: "Prevent duplicate charges",
                type: "high",
              },
            ]
          : [],
    });
  }
  function loop(now) {
    if (!document.hidden) elapsed += Math.min(500, now - last);
    last = now;
    show(Math.floor(elapsed / 2400) % 25);
    requestAnimationFrame(loop);
  }
  show(0);
  if (location.search === "?preview") window.seek = show;
  else requestAnimationFrame(loop);
}
