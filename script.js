(function () {
  const C = CONFIG, page = document.body.dataset.page;
  document.querySelectorAll("nav a").forEach(a => { if (a.dataset.n === page) a.classList.add("active"); });
  const grid = document.getElementById("grid"), status = document.getElementById("status");
  const q = document.getElementById("q"), sel = document.getElementById("lang");
  const lc = s => (s || "").toLowerCase();
  const inList = (r, list) => list.some(n => lc(n) === lc(r.name) || lc(n) === lc(r.full_name));
  const hay = r => lc([r.name, r.description, (r.topics || []).join(" ")].join(" "));
  const isCollab = r => inList(r, C.collabRepos) || C.collabKeywords.some(k => new RegExp("(^|[^a-z0-9])" + k + "([^a-z0-9]|$)").test(hay(r)));
  const isML = r => inList(r, C.mlRepos) || r.language === "Jupyter Notebook" || C.mlKeywords.some(k => hay(r).includes(k));
  const classify = r => isCollab(r) ? "collab" : isML(r) ? "ml" : "web";
  let repos = [];

  function esc(s) { return (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  function render() {
    const term = lc(q.value), lang = sel.value;
    let list = repos.filter(r => (page === "home" || r._type === page) &&
      (!lang || r.language === lang) && (!term || hay(r).includes(term)));
    if (page === "home" && !term && !lang) list = list.slice(0, 9);
    status.textContent = list.length ? "" : "No projects found.";
    grid.innerHTML = list.map(r => `<article class="card">
      <h3><a href="${r.html_url}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
      <p>${esc(r.description) || "No description yet."}</p>
      <div class="meta">${r.language ? `<span class="tag">${esc(r.language)}</span>` : ""}
      <span class="tag alt">${{ ml: "ML", web: "Web", collab: "Collab" }[r._type]}</span>
      <span class="muted">★ ${r.stargazers_count}</span></div></article>`).join("");
  }

  async function load() {
    try {
      const res = await fetch(`https://api.github.com/users/${C.username}/repos?per_page=100&sort=updated`);
      if (!res.ok) throw new Error(res.status);
      repos = await res.json();
      for (const full of C.collabRepos.filter(n => n.includes("/"))) {
        try { const r = await fetch("https://api.github.com/repos/" + full); if (r.ok) { const d = await r.json(); if (!repos.some(x => x.id === d.id)) repos.push(d); } } catch (e) {}
      }
      repos.forEach(r => r._type = classify(r));
      repos.sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
      const pool = page === "home" ? repos : repos.filter(r => r._type === page);
      [...new Set(pool.map(r => r.language).filter(Boolean))].sort()
        .forEach(l => sel.insertAdjacentHTML("beforeend", `<option>${esc(l)}</option>`));
      render();
    } catch (e) {
      status.innerHTML = `Couldn't load repositories (GitHub may be rate-limiting). Visit <a href="https://github.com/${C.username}">github.com/${C.username}</a>.`;
    }
  }
  q.addEventListener("input", render); sel.addEventListener("change", render);
  load();
})();
