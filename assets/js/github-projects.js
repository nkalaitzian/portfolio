(() => {
  const container = document.querySelector("#github-projects");
  if (!container) return;

  const username = container.dataset.username;
  const excludedNames = new Set(
    JSON.parse(container.dataset.exclusions || "[]").map((name) => name.toLowerCase())
  );

  const descriptions = JSON.parse(container.dataset.descriptions || "{}");

  function showStatus(message, includeProfileLink = false) {
    const status = document.createElement("p");
    status.className = "repo-status";
    status.setAttribute("role", "status");
    status.textContent = message;

    if (includeProfileLink) {
      const link = document.createElement("a");
      link.href = `https://github.com/${encodeURIComponent(username)}?tab=repositories`;
      link.textContent = "Browse repositories on GitHub";
      status.append(" ", link);
    }

    container.replaceChildren(status);
  }

  function createRepositoryCard(repository) {
    const card = document.createElement("article");
    card.className = "repo-card";

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = repository.html_url;
    link.textContent = repository.name;
    heading.append(link);

    const description = document.createElement("p");
    description.className = "repo-card__description";
    description.textContent = descriptions[repository.name.toLowerCase()] || repository.description || "A public project on GitHub.";

    const links = document.createElement("div");
    links.className = "repo-card__links";

    if (repository.has_pages && repository.homepage) {
      try {
        const homepage = new URL(repository.homepage);
        if (homepage.protocol === "https:" || homepage.protocol === "http:") {
          const liveLink = document.createElement("a");
          liveLink.href = homepage.href;
          liveLink.textContent = "Live page";
          links.append(liveLink);
        }
      } catch { }
    }

    const metadata = document.createElement("div");
    metadata.className = "repo-card__meta";

    const language = document.createElement("span");
    language.textContent = repository.language || "Repository";

    const updated = document.createElement("time");
    const updatedDate = new Date(repository.pushed_at || repository.updated_at);
    updated.dateTime = updatedDate.toISOString();
    updated.textContent = `Updated ${new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    }).format(updatedDate)}`;

    metadata.append(language, updated);
    card.append(heading, description, metadata);
    if (links.childElementCount > 0) card.append(links);
    return card;
  }

  async function loadRepositories() {
    try {
      const endpoint = new URL(`https://api.github.com/users/${encodeURIComponent(username)}/repos`);
      endpoint.search = new URLSearchParams({
        type: "owner",
        sort: "created",
        direction: "desc",
        per_page: "100"
      });

      const response = await fetch(endpoint);
      if (!response.ok) throw new Error(`GitHub API responded with ${response.status}`);

      const repositories = await response.json();
      const visibleRepositories = repositories.filter((repository) =>
        !repository.fork &&
        !repository.archived &&
        !excludedNames.has(repository.name.toLowerCase())
      );

      if (visibleRepositories.length === 0) {
        showStatus("No public repositories to show yet.");
        return;
      }

      const cards = document.createDocumentFragment();
      visibleRepositories.forEach((repository) => cards.append(createRepositoryCard(repository)));
      container.replaceChildren(cards);
    } catch (error) {
      showStatus("Repositories could not be loaded right now.", true);
      console.error("Unable to load GitHub repositories:", error);
    } finally {
      container.setAttribute("aria-busy", "false");
    }
  }

  loadRepositories();
})();