// Fills a member page from links.js. The name comes from <body data-member="...">.
const name = document.body.dataset.member;
const list = document.getElementById("links");
const entries = Object.entries(LINKS[name] || {});
for (const [network, url] of entries) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = network;
  list.appendChild(a);
}
if (!entries.length) list.textContent = "Links coming soon.";
