/* 장면 구성(JSON) → 그림책 SVG 일러스트
 * Gemini가 각 페이지마다 { time, place, hero, friend, props } 를 정하면 여기서 그림을 그립니다.
 * 이미지 생성 모델 없이도(무료·오프라인) 책 전체에 일관된 삽화를 붙일 수 있습니다. */
window.ART = (() => {
  const TIMES = ["dawn", "day", "dusk", "night"];
  const PLACES = ["meadow", "sea", "forest", "snow", "town", "mountain"];
  const HEROES = ["fox", "bunny", "bear", "cat", "owl", "whale", "child"];
  const PROPS = ["sun", "moon", "stars", "cloud", "rainbow", "tree", "pine", "house", "boat", "lighthouse", "flowers", "lantern", "kite", "snowflakes", "rain"];
  const SKY = { dawn: ["#ffcf9f", "#fff3c4"], day: ["#8fd3f4", "#e6f7ff"], dusk: ["#f6a3a0", "#7b5ea7"], night: ["#0e1b4d", "#3b2d6e"] };
  let uid = 0;
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

  const eyes = (x, y, gap = 16, r = 5) => `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="#2b2118"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="#2b2118"/><circle cx="${x - gap + 1.6}" cy="${y - 1.8}" r="${r / 2.6}" fill="#fff"/><circle cx="${x + gap + 1.6}" cy="${y - 1.8}" r="${r / 2.6}" fill="#fff"/>`;
  const blush = (x, y, gap = 26) => `<ellipse cx="${x - gap}" cy="${y}" rx="8" ry="5" fill="#ff8fa3" opacity=".55"/><ellipse cx="${x + gap}" cy="${y}" rx="8" ry="5" fill="#ff8fa3" opacity=".55"/>`;
  const smile = (x, y) => `<path d="M${x - 7} ${y} q7 7 14 0" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const shadow = `<ellipse cx="0" cy="4" rx="70" ry="12" fill="#000" opacity=".14"/>`;

  // 캐릭터: 원점(0,0)이 발 아래 중앙, 키 약 170
  const CHAR = {
    fox: () => `${shadow}<path d="M40 -30 q70 -10 60 -70 q-30 40 -60 40z" fill="#f08a3c"/><path d="M92 -95 q12 -8 8 -4 q-6 10 -14 14z" fill="#fff"/>
      <ellipse cx="0" cy="-45" rx="44" ry="45" fill="#f08a3c"/><ellipse cx="0" cy="-35" rx="26" ry="30" fill="#fff4e6"/>
      <path d="M-48 -150 l10 -48 l30 36z M48 -150 l-10 -48 l-30 36z" fill="#f08a3c"/><path d="M-40 -155 l5 -28 l16 22z M40 -155 l-5 -28 l-16 22z" fill="#5a2d14"/>
      <ellipse cx="0" cy="-125" rx="52" ry="44" fill="#f08a3c"/><path d="M-30 -112 q30 40 60 0 q-10 30 -30 32 q-20 -2 -30 -32z" fill="#fff4e6"/>
      ${eyes(0, -130, 20, 5.5)}<circle cx="0" cy="-104" r="6" fill="#2b2118"/>${blush(0, -112, 34)}`,
    bunny: () => `${shadow}<ellipse cx="-20" cy="-195" rx="14" ry="48" fill="#f4f1ee" transform="rotate(-10 -20 -195)"/><ellipse cx="22" cy="-195" rx="14" ry="48" fill="#f4f1ee" transform="rotate(12 22 -195)"/>
      <ellipse cx="-20" cy="-192" rx="6" ry="34" fill="#ffc2d1" transform="rotate(-10 -20 -192)"/><ellipse cx="22" cy="-192" rx="6" ry="34" fill="#ffc2d1" transform="rotate(12 22 -192)"/>
      <circle cx="46" cy="-28" r="16" fill="#fff"/><ellipse cx="0" cy="-45" rx="42" ry="46" fill="#f4f1ee"/><ellipse cx="0" cy="-38" rx="24" ry="28" fill="#fff"/>
      <ellipse cx="0" cy="-122" rx="48" ry="42" fill="#f4f1ee"/>${eyes(0, -128, 18, 5.5)}<path d="M-5 -110 h10 l-5 6z" fill="#ff8fa3"/>${blush(0, -112, 30)}${smile(0, -102)}`,
    bear: () => `${shadow}<circle cx="-42" cy="-160" r="18" fill="#8a5a3b"/><circle cx="42" cy="-160" r="18" fill="#8a5a3b"/><circle cx="-42" cy="-160" r="9" fill="#d9a77c"/><circle cx="42" cy="-160" r="9" fill="#d9a77c"/>
      <ellipse cx="0" cy="-48" rx="52" ry="50" fill="#8a5a3b"/><ellipse cx="0" cy="-40" rx="30" ry="32" fill="#d9a77c"/>
      <circle cx="0" cy="-125" r="50" fill="#8a5a3b"/><ellipse cx="0" cy="-108" rx="24" ry="18" fill="#e7c39d"/>${eyes(0, -134, 20, 5.5)}<ellipse cx="0" cy="-114" rx="8" ry="6" fill="#2b2118"/>${blush(0, -114, 34)}${smile(0, -102)}`,
    cat: () => `${shadow}<path d="M38 -20 q60 0 50 -70" stroke="#9aa0ad" stroke-width="14" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-45" rx="40" ry="46" fill="#9aa0ad"/><ellipse cx="0" cy="-38" rx="22" ry="28" fill="#eceef2"/>
      <path d="M-46 -140 l4 -44 l32 26z M46 -140 l-4 -44 l-32 26z" fill="#9aa0ad"/><path d="M-38 -146 l3 -22 l14 12z M38 -146 l-3 -22 l-14 12z" fill="#ffc2d1"/>
      <ellipse cx="0" cy="-122" rx="50" ry="42" fill="#9aa0ad"/><path d="M-12 -150 l4 14 M0 -152 v14 M12 -150 l-4 14" stroke="#7b808c" stroke-width="4" stroke-linecap="round"/>
      ${eyes(0, -126, 19, 6)}<path d="M-5 -110 h10 l-5 6z" fill="#ff8fa3"/>${smile(0, -101)}<path d="M-22 -108 h-26 M-22 -102 h-24 M22 -108 h26 M22 -102 h24" stroke="#5c606b" stroke-width="2"/>${blush(0, -112, 30)}`,
    owl: () => `${shadow}<path d="M-46 -150 l8 -30 l20 22z M46 -150 l-8 -30 l-20 22z" fill="#7a5c3e"/>
      <ellipse cx="0" cy="-85" rx="56" ry="85" fill="#7a5c3e"/><ellipse cx="0" cy="-60" rx="36" ry="52" fill="#e9d7b8"/>
      <path d="M-20 -70 q5 6 10 0 M5 -70 q5 6 10 0 M-10 -50 q5 6 10 0 M-28 -48 q5 6 10 0 M10 -50 q5 6 10 0" stroke="#b89a6e" stroke-width="3" fill="none"/>
      <circle cx="-22" cy="-128" r="20" fill="#fff8e7"/><circle cx="22" cy="-128" r="20" fill="#fff8e7"/>${eyes(0, -128, 22, 8)}<path d="M-6 -112 l6 12 l6 -12z" fill="#f2a541"/>
      <path d="M-56 -90 q-24 30 -6 70 q10 -40 6 -70z M56 -90 q24 30 6 70 q-10 -40 -6 -70z" fill="#5f462e"/>`,
    whale: () => `<path d="M-120 -50 q-10 -60 70 -80 q110 -20 150 30 q20 40 -20 60 q-80 30 -200 -10z" fill="#4a7fc1"/>
      <path d="M-110 -40 q80 40 200 10 q-60 30 -140 18z" fill="#cfe3f7"/><path d="M90 -70 q50 -50 60 -20 q-10 10 -30 8 q30 20 10 40 q-20 -10 -40 -28z" fill="#4a7fc1"/>
      ${eyes(-60, -70, 0, 6)}${blush(-60, -56, 0)}<path d="M-90 -50 q20 10 40 2" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-30 -132 q-6 -30 -22 -34 M-30 -132 q6 -30 22 -34 M-30 -132 v-36" stroke="#9fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    child: () => `${shadow}<path d="M-14 -6 v-30 M14 -6 v-30" stroke="#5b4636" stroke-width="12" stroke-linecap="round"/>
      <path d="M-44 -40 l18 -72 h52 l18 72z" fill="#e56b6f"/><path d="M-26 -108 q-26 20 -30 46 M26 -108 q26 20 30 46" stroke="#f6c9a0" stroke-width="12" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-145" r="40" fill="#f6c9a0"/><path d="M-42 -150 q0 -46 42 -46 q42 0 42 46 q-20 -24 -42 -22 q-22 -2 -42 22z" fill="#3d2b1f"/>
      ${eyes(0, -142, 15, 5)}${blush(0, -128, 24)}${smile(0, -124)}`,
  };

  const P = {
    sun: (r, W) => `<g transform="translate(${W - 200} 120)"><circle r="62" fill="#ffd166" opacity=".35"/><circle r="44" fill="#ffd166"/></g>`,
    moon: (r, W) => `<g transform="translate(${W - 200} 120)"><circle r="70" fill="#fff6c9" opacity=".18"/><circle r="40" fill="#fff6c9"/><circle cx="-12" cy="6" r="6" fill="#efe3a8"/><circle cx="10" cy="-14" r="4" fill="#efe3a8"/></g>`,
    stars: (r, W) => Array.from({ length: 34 }, () => `<circle cx="${r() * W}" cy="${r() * 300}" r="${0.8 + r() * 2.2}" fill="#fff" opacity="${0.5 + r() * 0.5}"/>`).join(""),
    cloud: (r, W) => [0, 1].map((k) => { const x = 80 + r() * (W - 300), y = 70 + r() * 110, s = 0.7 + r() * 0.6; return `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92"><circle cx="0" cy="0" r="30"/><circle cx="34" cy="-14" r="38"/><circle cx="72" cy="0" r="30"/><rect x="0" y="0" width="72" height="30"/></g>`; }).join(""),
    rainbow: (r, W) => `<g transform="translate(${W / 2} 470)" fill="none" stroke-width="16" opacity=".75">${["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"].map((c, i) => `<path d="M${-330 + i * 16} 0 a${330 - i * 16} ${300 - i * 16} 0 0 1 ${(330 - i * 16) * 2} 0" stroke="${c}"/>`).join("")}</g>`,
    snowflakes: (r, W) => Array.from({ length: 40 }, () => `<circle cx="${r() * W}" cy="${r() * 560}" r="${2 + r() * 3}" fill="#fff" opacity=".85"/>`).join(""),
    rain: (r, W) => Array.from({ length: 60 }, () => { const x = r() * W, y = r() * 520; return `<path d="M${x} ${y} l-6 18" stroke="#9fc5e8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`; }).join(""),
    kite: (r, W) => `<g transform="translate(${W * 0.62} 150) rotate(12)"><path d="M0 -50 l36 50 l-36 60 l-36 -60z" fill="#ff6b6b"/><path d="M0 -50 v110 M-36 0 h72" stroke="#fff" stroke-width="3"/><path d="M0 60 q-20 40 10 70 q-30 40 -60 160" stroke="#555" stroke-width="2" fill="none"/></g>`,
  };
  const FG = {
    tree: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-70" width="20" height="70" fill="#8a5a3b"/><circle cx="0" cy="-110" r="52" fill="#57a773"/><circle cx="-34" cy="-86" r="34" fill="#4c9a68"/><circle cx="34" cy="-86" r="34" fill="#63b37f"/></g>`,
    pine: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-30" width="16" height="30" fill="#6b4a33"/><path d="M0 -190 l46 70 h-22 l40 56 h-22 l36 46 h-156 l36 -46 h-22 l40 -56 h-22z" fill="#2f7a5b"/></g>`,
    house: (x, y, s = 1, night) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-90" width="120" height="90" fill="#f2e2c4"/><path d="M-74 -86 l74 -64 l74 64z" fill="#c8553d"/><rect x="-14" y="-50" width="28" height="50" fill="#8a5a3b"/><rect x="-46" y="-70" width="24" height="22" fill="${night ? "#ffd166" : "#a8d8ff"}"/><rect x="22" y="-70" width="24" height="22" fill="${night ? "#ffd166" : "#a8d8ff"}"/></g>`,
    lighthouse: (x, y, s = 1, night) => `<g transform="translate(${x} ${y}) scale(${s})">${night ? `<path d="M0 -262 l-300 -60 v80z M0 -262 l300 -60 v80z" fill="#fff3b0" opacity=".28"/>` : ""}<path d="M-40 0 l14 -220 h52 l14 220z" fill="#f8f9fa"/><path d="M-36 -60 h72 l-3 -40 h-66z M-31 -150 h62 l-2 -36 h-58z" fill="#e5383b"/><rect x="-30" y="-262" width="60" height="42" fill="${night ? "#ffe066" : "#bde0fe"}"/><path d="M-38 -262 l38 -30 l38 30z" fill="#e5383b"/><rect x="-44" y="-222" width="88" height="8" fill="#343a40"/></g>`,
    boat: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 -20 h140 l-26 30 h-88z" fill="#b5651d"/><path d="M0 -20 v-110" stroke="#5b4636" stroke-width="6"/><path d="M4 -126 q56 50 0 100z" fill="#fff"/><path d="M-4 -110 q-44 40 0 84z" fill="#ffd6a5"/></g>`,
    flowers: (x, y, s = 1, _n, r) => Array.from({ length: 9 }, (_, i) => { const fx = x + (i - 4) * 46 + r() * 20, fy = y + r() * 30, c = ["#ff6b6b", "#ffd43b", "#f783ac", "#ffffff", "#b197fc"][i % 5]; return `<g transform="translate(${fx} ${fy}) scale(${s})"><path d="M0 0 v-26" stroke="#4c9a68" stroke-width="4"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${Math.cos((a * Math.PI) / 180) * 8}" cy="${-30 + Math.sin((a * Math.PI) / 180) * 8}" r="7" fill="${c}"/>`).join("")}<circle cx="0" cy="-30" r="5" fill="#f59f00"/></g>`; }).join(""),
    lantern: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-40" r="46" fill="#ffe066" opacity=".3"/><path d="M0 -92 v14" stroke="#5b4636" stroke-width="4"/><rect x="-18" y="-78" width="36" height="50" rx="8" fill="#ffd43b" stroke="#8a5a3b" stroke-width="4"/><circle cx="-6" cy="-58" r="3" fill="#fff"/><circle cx="6" cy="-46" r="2.5" fill="#fff"/></g>`,
  };

  function ground(place, time, W, H, r) {
    const dark = time === "night", g = (a, b) => (dark ? b : a);
    switch (place) {
      case "sea": return `<rect y="${H * 0.62}" width="${W}" height="${H}" fill="${g("#4dabf7", "#1d3b74")}"/>` + [0, 1, 2, 3].map((k) => `<path d="M0 ${H * 0.66 + k * 40} ${Array.from({ length: 12 }, (_, i) => `q${W / 24} -14 ${W / 12} 0`).join(" ")}" stroke="${g("#d0ebff", "#4c6ef5")}" stroke-width="4" fill="none" opacity=".7"/>`).join("") + `<path d="M${W * 0.55} ${H} q60 -150 ${W * 0.45} -170 v170z" fill="${g("#e9c46a", "#4a4e69")}"/>`;
      case "snow": return `<path d="M0 ${H * 0.62} q${W * 0.3} -80 ${W * 0.55} -10 t${W * 0.45} -30 V${H} H0z" fill="${g("#e7f5ff", "#b6c2e0")}"/><path d="M0 ${H * 0.78} q${W * 0.4} -60 ${W} 0 V${H} H0z" fill="${g("#ffffff", "#d0d8ee")}"/>`;
      case "mountain": return `<path d="M-40 ${H * 0.7} L${W * 0.22} ${H * 0.22} L${W * 0.48} ${H * 0.7}z" fill="${g("#7d8ca3", "#3d4466")}"/><path d="M${W * 0.22} ${H * 0.22} l40 60 l-30 -6 l-24 20 l-24 -18 l-30 4z" fill="#fff"/><path d="M${W * 0.3} ${H * 0.7} L${W * 0.66} ${H * 0.14} L${W * 1.05} ${H * 0.7}z" fill="${g("#93a1b8", "#4a5178")}"/><path d="M${W * 0.66} ${H * 0.14} l50 76 l-36 -8 l-26 22 l-30 -20 l-34 8z" fill="#fff"/><path d="M0 ${H * 0.68} q${W / 2} -50 ${W} 0 V${H} H0z" fill="${g("#7cc47f", "#2e5e4e")}"/>`;
      case "town": return `<path d="M0 ${H * 0.72} q${W / 2} -40 ${W} 0 V${H} H0z" fill="${g("#9bd17b", "#2e5e4e")}"/>`;
      case "forest": return `<path d="M0 ${H * 0.66} q${W * 0.25} -50 ${W * 0.5} 0 t${W * 0.5} 0 V${H} H0z" fill="${g("#6fbf73", "#23493d")}"/><path d="M0 ${H * 0.8} q${W / 2} -40 ${W} 0 V${H} H0z" fill="${g("#57a773", "#1d3d33")}"/>`;
      default: return `<path d="M0 ${H * 0.66} q${W * 0.3} -70 ${W * 0.6} -10 t${W * 0.4} 10 V${H} H0z" fill="${g("#8fd18f", "#2b5a46")}"/><path d="M0 ${H * 0.8} q${W * 0.5} -50 ${W} 0 V${H} H0z" fill="${g("#6fbf73", "#23493d")}"/>`;
    }
  }

  function draw(scene = {}, seed = 1) {
    const id = "a" + (++uid), W = 800, H = 600, r = rng(Math.abs(seed * 9301 + 49297) % 2147483646 + 1);
    const time = TIMES.includes(scene.time) ? scene.time : "day";
    const place = PLACES.includes(scene.place) ? scene.place : "meadow";
    const hero = HEROES.includes(scene.hero) ? scene.hero : "fox";
    const friend = HEROES.includes(scene.friend) && scene.friend !== hero ? scene.friend : null;
    let props = (scene.props || []).filter((p) => PROPS.includes(p));
    if (!props.some((p) => p === "sun" || p === "moon")) props.unshift(time === "night" ? "moon" : time === "day" ? "sun" : "cloud");
    if (time === "night" && !props.includes("stars")) props.push("stars");
    const night = time === "night", [s1, s2] = SKY[time];
    let back = "", mid = "", front = "";
    for (const p of props) if (P[p]) back += P[p](r, W);
    const gy = place === "sea" ? H * 0.64 : H * 0.74;
    if (props.includes("lighthouse")) mid += FG.lighthouse(place === "sea" ? W * 0.83 : W * 0.8, gy + (place === "sea" ? 40 : 0), 0.95, night);
    if (props.includes("house")) mid += FG.house(W * 0.78, gy - 6, 0.9, night) + (place === "town" ? FG.house(W * 0.6, gy - 30, 0.6, night) + FG.house(W * 0.93, gy - 26, 0.55, night) : "");
    if (place === "town" && !props.includes("house")) mid += FG.house(W * 0.75, gy - 10, 0.8, night) + FG.house(W * 0.92, gy - 24, 0.55, night);
    if (props.includes("pine") || place === "forest") mid += FG.pine(W * 0.08, gy - 10, 1.1) + FG.pine(W * 0.2, gy - 34, 0.8) + FG.pine(W * 0.9, gy - 14, 1.05) + (place === "forest" ? FG.pine(W * 0.72, gy - 40, 0.7) : "");
    if (props.includes("tree")) mid += FG.tree(W * 0.12, gy, 1) + FG.tree(W * 0.88, gy - 20, 0.8);
    if (props.includes("boat")) mid += FG.boat(place === "sea" ? W * 0.3 : W * 0.6, place === "sea" ? H * 0.72 : gy, place === "sea" ? 0.9 : 0.7);
    if (props.includes("flowers")) front += FG.flowers(W * 0.5, H * 0.9, 0.9, null, r);
    const hx = hero === "whale" ? W * 0.45 : friend ? W * 0.38 : W * 0.46, hy = hero === "whale" ? H * 0.86 : H * 0.88;
    if (hero === "whale" || place !== "sea") front += `<g transform="translate(${hx} ${hy}) scale(${hero === "whale" ? 1.25 : 1.15})">${CHAR[hero]()}</g>`;
    else front += `<g transform="translate(${W * 0.64} ${H * 0.94}) scale(.74)">${CHAR[hero]()}</g>`;
    if (friend) front += `<g transform="translate(${W * 0.64} ${H * 0.9}) scale(.85) scale(-1 1)">${CHAR[friend]()}</g>`;
    if (props.includes("lantern")) front += FG.lantern(hx + 78, hy - 40, 1);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="art">
<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? s1 : s2}"/><stop offset="1" stop-color="${night ? s2 : s1}"/></linearGradient>
<filter id="${id}p"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .42  0 0 0 0 .3  0 0 0 .09 0"/></filter></defs>
<rect width="${W}" height="${H}" fill="url(#${id}g)"/>${back}${ground(place, time, W, H, r)}${mid}${front}
<rect width="${W}" height="${H}" filter="url(#${id}p)"/></svg>`;
  }
  return { draw, TIMES, PLACES, HEROES, PROPS };
})();
