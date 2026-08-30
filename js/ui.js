import { escapeHtml } from "./app.js";

export function renderProviderCard(p) {
  return `
    <a href="provider-details.html?id=${p.id}" class="tilt-card" data-tilt>
      <div class="provider-card">
        <div class="provider-avatar" style="background:linear-gradient(135deg, var(--accent), var(--accent-2));">${p.initials}</div>
        <div>
          <span class="badge">${escapeHtml(p.category)}</span>
          <h3>${escapeHtml(p.name)}</h3>
        </div>
        <div class="provider-meta">
          <span>📍 ${escapeHtml(p.location)}</span>
          <span>🛠 ${p.experience} yrs exp</span>
        </div>
        <div class="provider-foot">
          <span class="price-tag">Rs ${p.price}<span style="font-size:.7rem;color:var(--text-muted);font-weight:400;">/visit</span></span>
          <span class="rating">★ ${p.rating}</span>
        </div>
      </div>
    </a>`;
}

// Builds the signature isometric "cube field" used in the hero
export function buildCubeField(container, count = 9) {
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const cube = document.createElement("div");
    cube.className = "cube";
    cube.style.animationDelay = `${i * 0.15}s`;
    container.appendChild(cube);
  }
}

// Builds a low-poly faceted background (home page hero signature).
// Each facet gets a beveled light-to-dark gray gradient + a thin
// silver ridge line, so the surface reads as embossed 3D panels.
export function buildGoldFacets(svg, cols = 8, rows = 5) {
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const W = 600, H = 380;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = "";

  const defs = document.createElementNS(NS, "defs");
  svg.appendChild(defs);

  const cellW = W / cols, cellH = H / rows;
  const pts = [];
  for (let r = 0; r <= rows; r++) {
    pts[r] = [];
    for (let c = 0; c <= cols; c++) {
      const jx = (Math.random() - 0.5) * cellW * 0.6;
      const jy = (Math.random() - 0.5) * cellH * 0.6;
      pts[r][c] = [c * cellW + jx, r * cellH + jy];
    }
  }

  // A handful of light/dark gray pairs to bevel each facet with
  const grayPairs = [
    ["#7A7A7F", "#2B2B2E"], ["#6C6C71", "#242426"], ["#87878C", "#333336"],
    ["#5E5E63", "#1D1D1F"], ["#94949A", "#3A3A3D"], ["#666469", "#28282A"]
  ];
  const angles = ["0%,0%,100%,100%", "100%,0%,0%,100%", "0%,50%,100%,50%", "50%,0%,50%,100%"];
  let gid = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p1 = pts[r][c], p2 = pts[r][c + 1], p3 = pts[r + 1][c], p4 = pts[r + 1][c + 1];
      [[p1, p2, p3], [p2, p4, p3]].forEach(tri => {
        const [x1, y1, x2, y2] = angles[Math.floor(Math.random() * angles.length)].split(",");
        const [light, dark] = grayPairs[Math.floor(Math.random() * grayPairs.length)];
        const gradId = `facetGrad${gid++}`;
        const grad = document.createElementNS(NS, "linearGradient");
        grad.setAttribute("id", gradId);
        grad.setAttribute("x1", x1); grad.setAttribute("y1", y1);
        grad.setAttribute("x2", x2); grad.setAttribute("y2", y2);
        const s1 = document.createElementNS(NS, "stop");
        s1.setAttribute("offset", "0%"); s1.setAttribute("stop-color", light);
        const s2 = document.createElementNS(NS, "stop");
        s2.setAttribute("offset", "100%"); s2.setAttribute("stop-color", dark);
        grad.appendChild(s1); grad.appendChild(s2);
        defs.appendChild(grad);

        const poly = document.createElementNS(NS, "polygon");
        poly.setAttribute("points", tri.map(p => p.join(",")).join(" "));
        poly.setAttribute("fill", `url(#${gradId})`);
        poly.setAttribute("stroke", "rgba(255,255,255,.28)");
        poly.setAttribute("stroke-width", "1.1");
        poly.setAttribute("stroke-linejoin", "round");
        svg.appendChild(poly);
      });
    }
  }
}

// Attaches a mouse-follow 3D tilt to every [data-tilt] card in a container
export function attachTilt(root = document) {
  const cards = root.querySelectorAll("[data-tilt] .provider-card, [data-tilt].provider-card");
  cards.forEach(card => {
    const wrap = card.closest("[data-tilt]") || card;
    wrap.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`;
    });
    wrap.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(700px) rotateX(0) rotateY(0) translateY(0)";
    });
  });
}
