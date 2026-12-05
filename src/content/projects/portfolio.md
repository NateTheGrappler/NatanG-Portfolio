---
title: This Portfolio
githubLink: NatanG-Portfolio
repo: NateTheGrappler/NatanG-Portfolio
terminalDesc: My personal portfolio site, the one you're looking at
description: A static Astro site with build-time GitHub data, a theme picker, and a Cloudflare Worker backend using KV and D1 for live homelab status and a global click counter.
tags: [Astro, TypeScript, React, Cloudflare Workers, D1, SQL]
date: November 25th, 2026
website: https://natanguzinski.dev
featured: false
order: 7
---

# natanguzinski.dev

A place where I converge basically my entire life as a person who loves computers and software.
My documented journey as an engineer building things ranging from software, to architecture, to
networks, to real server racks, etc. 

<p align="center">
  <img src="/public/projects/indexPageHigher.png" alt="indexPageHigher" width="auto" />
</p>
<p align="center">
  <img src="/public/projects/indexPageLower.png" alt="indexPageLower" width="auto" />
</p>

The page includes things like my projects through all of my years, a live status of
my homelab which is pinged by a KV worker, as well as access to my set up for obsidian notes (the ones I chose to share at least).

## Stack

[Astro](https://astro.build) with React islands, deployed on Cloudflare Pages. The status, click and view APIs live in a separate Cloudflare Worker using KV and D1.

## Inspiration
Large inspiration for the structure and concept came from jasoncameron.dev.
Themes were inspired by existing projects such as the midascloud, or oli-nat documentation websites. 
Equally a lot of advice from family and friends, as well as my experience with the UNIX style terminals.



---
### Thank you for visiting! Leave a star if you got something from the site!