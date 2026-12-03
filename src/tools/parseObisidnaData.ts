import index from "../data/contentIndex.json"

//things to exclude from graph
const EXCLUDE = ["templates/", "main-notes/workout/"];

const entries = Object.values(index).filter(
  (n) => !EXCLUDE.some((prefix) => n.slug.startsWith(prefix))
);


//the data you would actually need
export const nodes = entries.map((n) => ({
  id: n.slug,
  title: n.title,
  group: n.slug.split("/")[0],
}));

//valud set of ids from the nodes
const ids = new Set(nodes.map((n) => n.id));

//links between all of the nodes
export const links = entries.flatMap((n) =>
  n.links
    .filter((target) => ids.has(target) && target !== n.slug)
    .map((target) => ({ source: n.slug, target }))
);