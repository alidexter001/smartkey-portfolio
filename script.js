"use strict";
document.documentElement.classList.add("js");

const menu = document.querySelector("#menu");
const nav = document.querySelector("#navlinks");
function toggleNav(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}
menu.hidden = false;
menu.addEventListener("click", () => toggleNav(!nav.classList.contains("open")));
document.querySelector("header").addEventListener("click", (event) => {
  if (event.target.closest("a") && nav.classList.contains("open")) toggleNav(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleNav(false);
    menu.focus();
  }
});

const field = document.getElementById("search");
if (field) {
  const filter = document.getElementById("domain");
  const counter = document.getElementById("total");
  const projects = Array.from(document.querySelectorAll(".project"), (node) => ({
    node,
    text: normalize(node.textContent),
    domain: node.dataset.domain,
  }));
  function normalize(value) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }
  function update() {
    const terms = normalize(field.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { node, text, domain } of projects) {
      const match = (!filter.value || filter.value === domain) && terms.every((term) => text.includes(term));
      node.hidden = !match;
      if (match) count++;
    }
    counter.textContent = count + (count === 1 ? " public project" : " public projects");
    document.getElementById("no-results").hidden = count > 0;
  }
  function clear() {
    field.value = "";
    filter.value = "";
    update();
  }
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.classList.contains("project")) return;
    if (target.hidden) clear();
    target.querySelector("details").open = true;
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  document.querySelector(".library-tools").hidden = false;
  field.addEventListener("input", update);
  filter.addEventListener("change", update);
  document.getElementById("clear").addEventListener("click", () => {
    clear();
    field.focus();
  });
  window.addEventListener("hashchange", reveal);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      field.focus();
      field.select();
    }
  });
  reveal();
} else {
  // Preserve project links shared before the project library moved to its own page.
  const moved = new Set(document.getElementById("main").dataset.projectIds.split(" "));
  function followOldLink() {
    const key = location.hash.slice(1);
    if (moved.has(key)) location.replace("work.html#" + key);
    else if (key === "projects" || key === "project-index") location.replace("work.html");
    else if (key === "systems") location.replace("work.html#akstreamers");
  }
  followOldLink();
  window.addEventListener("hashchange", followOldLink);
}
