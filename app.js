(() => {
  const cfg = window.PORTFOLIO || { username: "orkidagjeli", WEB_PROJECTS: [], ML_PROJECTS: [] };
  const $ = (id) => document.getElementById(id);
  const escapeHTML = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const mlWords = /\b(machine.?learning|deep.?learning|artificial.?intelligence|\bai\b|neural|tensorflow|pytorch|scikit|sklearn|classification|regression|prediction|nlp|computer.?vision|data.?science|dataset|model|jupyter|notebook)\b/i;
  const webWords = /\b(website|web.?app|frontend|front.?end|backend|full.?stack|react|angular|vue|html|css|javascript|php|laravel|node|e.?commerce|portfolio|weather.?app|management.?system|library|booking)\b/i;
  function category(repo) {
    const name = repo.name || "";
    if (cfg.ML_PROJECTS?.includes(name)) return "ml";
    if (cfg.WEB_PROJECTS?.includes(name)) return "web";
    const text = [name, repo.description || "", ...(repo.topics || [])].join(" ");
    return mlWords.test(text) && !webWords.test(text) ? "ml" : "web";
  }
  function card(repo) {
    const lang = repo.language || "Not specified";
    const desc = repo.description || "A project by Orkida Agjeli. Visit the repository to explore the code and details.";
    const updated = new Date(repo.updated_at).toLocaleDateString(undefined, { year: "numeric", month: "short" });
    return `<article class="project-card"><div class="card-top"><span class="repo-mark">⌘</span><span class="repo-date">UPDATED ${escapeHTML(updated)}</span></div><h3>${escapeHTML(repo.name)}</h3><p class="project-description">${escapeHTML(desc)}</p><div class="language-row"><span class="language-dot"></span><span>${escapeHTML(lang)}</span></div><div class="card-bottom"><span class="repo-stats">☆ ${repo.stargazers_count} &nbsp;⑂ ${repo.forks_count}</span><a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noreferrer">VIEW REPOSITORY ↗</a></div></article>`;
  }
  function showError(container, message) {
    if (container) container.innerHTML = `<div class="error-state">${escapeHTML(message)}<br><a href="https://github.com/${encodeURIComponent(cfg.username)}?tab=repositories" target="_blank" rel="noreferrer">Browse repositories on GitHub ↗</a></div>`;
  }
  async function load() {
    const page = document.body.dataset.page;
    const projectContainer = $("projects");
    const featured = $("featured-projects");
    try {
      const [userRes, repoRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(cfg.username)}`),
        fetch(`https://api.github.com/users/${encodeURIComponent(cfg.username)}/repos?per_page=100&sort=updated`)
      ]);
      if (!userRes.ok || !repoRes.ok) throw new Error(repoRes.status === 403 ? "GitHub API rate limit reached. Please refresh in a little while." : "Could not load GitHub data.");
      const user = await userRes.json();
      const repos = (await repoRes.json()).filter(r => !r.fork && !r.archived);
      const languages = new Set(repos.map(r => r.language).filter(Boolean));
      if ($("repo-count")) $("repo-count").textContent = user.public_repos;
      if ($("followers")) $("followers").textContent = user.followers;
      if ($("language-count")) $("language-count").textContent = languages.size;
      const webRepos = repos.filter(r => category(r) === "web");
      const mlRepos = repos.filter(r => category(r) === "ml");
      if ($("web-total")) $("web-total").textContent = `${webRepos.length} PROJECTS`;
      if ($("ml-total")) $("ml-total").textContent = `${mlRepos.length} PROJECTS`;
      if (featured) {
        const selected = repos.slice(0, 3);
        featured.innerHTML = selected.length ? selected.map(card).join("") : '<p class="empty">No public projects found.</p>';
      }
      if (projectContainer) {
        const data = page === "ml" ? mlRepos : webRepos;
        const search = $("search"), filter = $("language-filter");
        const available = [...new Set(data.map(r => r.language).filter(Boolean))].sort();
        filter.innerHTML = '<option value="">All languages</option>' + available.map(l => `<option value="${escapeHTML(l)}">${escapeHTML(l)}</option>`).join("");
        const render = () => {
          const q = search.value.toLowerCase().trim(), lang = filter.value;
          const filtered = data.filter(r => (!lang || r.language === lang) && (!q || `${r.name} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase().includes(q)));
          projectContainer.innerHTML = filtered.length ? filtered.map(card).join("") : "";
          $("empty").classList.toggle("hidden", filtered.length > 0);
        };
        search.addEventListener("input", render); filter.addEventListener("change", render); render();
      }
    } catch (err) {
      showError(projectContainer || featured, err.message || "Something went wrong.");
      if ($("web-total")) $("web-total").textContent = "UNAVAILABLE";
      if ($("ml-total")) $("ml-total").textContent = "UNAVAILABLE";
    }
  }
  document.addEventListener("DOMContentLoaded", load);
})();