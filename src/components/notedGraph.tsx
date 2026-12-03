import { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import { forceX, forceY } from "d3-force";

//Looks
const NODE_BASE = 2;         
const NODE_GROWTH = 1;       
const LINK_WIDTH = 0.5;      
const LINK_WIDTH_HOVER = 1.5;
const DIM_ALPHA = 0.15;      
const LABEL_ZOOM = 1.6;      
const LABEL_SIZE = 12;       

//Physics
const REPULSION = -30;          
const LINK_DISTANCE = 100;       
const GRAVITY = 0.05;           
const VELOCITY_DECAY = 0.4;     
const WARMUP_TICKS = 60;        
const COOLDOWN_TICKS = 120;     

//extra
const PARTICLES_ON_HOVER = 2; 
const PARTICLE_SPEED = 0.03;
const PARTICLE_WIDTH = 2;

type GraphNode = {
  id: string;
  title: string;
  group: string;
  degree?: number;
  x?: number;
  y?: number;
};

type GraphLink = {
  source: string | GraphNode;
  target: string | GraphNode;
};

type Props = {
  nodes: GraphNode[];
  links: GraphLink[];
  notesBase: string;
};

// After the simulation starts, force-graph replaces link ends with node objects.
const idOf = (end: string | GraphNode) => (typeof end === "string" ? end : end.id);

const radiusOf = (node: GraphNode) => NODE_BASE + NODE_GROWTH * Math.sqrt(node.degree ?? 0);

function readThemeColors() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    node: v("--accent", "#e6a823"),
    accent: v("--accent", "#e6a823"),
    link: v("--pc-border", "#1e3a5f"),
    text: v("--text", "#e8ecf4"),
  };
}

export default function NotesGraph({ nodes, links, notesBase }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<ForceGrapanyhMethods>();
  const hasFitted = useRef(false);

  const [size, setSize] = useState({ w: 600, h: 400 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [colors, setColors] = useState(readThemeColors);

  // Copy the data (force-graph mutates it) and count each node's links.
  const data = useMemo(() => {
    const degree = new Map<string, number>();
    for (const l of links) {
      const s = idOf(l.source);
      const t = idOf(l.target);
      degree.set(s, (degree.get(s) ?? 0) + 1);
      degree.set(t, (degree.get(t) ?? 0) + 1);
    }
    return {
      nodes: nodes.map((n) => ({ ...n, degree: degree.get(n.id) ?? 0 })),
      links: links.map((l) => ({ ...l })),
    };
  }, [nodes, links]);

  // id -> set of directly connected ids, for hover highlighting.
  const neighbors = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const l of links) {
      const s = idOf(l.source);
      const t = idOf(l.target);
      if (!map.has(s)) map.set(s, new Set());
      if (!map.has(t)) map.set(t, new Set());
      map.get(s)!.add(t);
      map.get(t)!.add(s);
    }
    return map;
  }, [links]);

  // Keep the canvas the same size as its container.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-read the colors whenever the site theme changes.
  useEffect(() => {
    const mo = new MutationObserver(() => setColors(readThemeColors()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  // Physics settings.
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;
    fg.d3Force("charge")?.strength(REPULSION);
    fg.d3Force("link")?.distance(LINK_DISTANCE);
    fg.d3Force("x", forceX(0).strength(GRAVITY));
    fg.d3Force("y", forceY(0).strength(GRAVITY));
    fg.d3ReheatSimulation();
  }, []);

  const touchesHovered = (link: GraphLink) =>
    hovered !== null && (idOf(link.source) === hovered || idOf(link.target) === hovered);

  const isLit = (id: string) =>
    hovered === null || id === hovered || (neighbors.get(hovered)?.has(id) ?? false);

  return (
    <div ref={wrapRef} style={{ position: "absolute", inset: 0 }}>
      <ForceGraph2D
        ref={fgRef}
        graphData={data}
        width={size.w}
        height={size.h}
        backgroundColor="rgba(0,0,0,0)"
        warmupTicks={WARMUP_TICKS}
        cooldownTicks={COOLDOWN_TICKS}
        d3VelocityDecay={VELOCITY_DECAY}
        onEngineStop={() => {
          // Fit once after the first layout; don't jump around after every drag.
          if (hasFitted.current) return;
          hasFitted.current = true;
        }}
        onNodeHover={(node) => setHovered(node ? (node as GraphNode).id : null)}
        onNodeClick={(node) => window.open(`${notesBase}/${(node as GraphNode).id}`, "_blank")}
        linkColor={(l) => (touchesHovered(l as GraphLink) ? colors.accent : colors.link)}
        linkWidth={(l) => (touchesHovered(l as GraphLink) ? LINK_WIDTH_HOVER : LINK_WIDTH)}
        linkDirectionalParticles={(l) => (touchesHovered(l as GraphLink) ? PARTICLES_ON_HOVER : 0)}
        linkDirectionalParticleSpeed={PARTICLE_SPEED}
        linkDirectionalParticleWidth={PARTICLE_WIDTH}
        linkDirectionalParticleColor={() => colors.accent}
        nodeCanvasObject={(n, ctx, scale) => {
          const node = n as GraphNode;
          const r = radiusOf(node);

          ctx.globalAlpha = isLit(node.id) ? 1 : DIM_ALPHA;

          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r, 0, 2 * Math.PI);
          ctx.fillStyle = node.id === hovered ? colors.accent : colors.node;
          ctx.fill();

          if (scale > LABEL_ZOOM || node.id === hovered) {
            ctx.font = `${LABEL_SIZE / scale}px "JetBrains Mono", monospace`;
            ctx.textAlign = "center";
            ctx.fillStyle = colors.text;
            ctx.fillText(node.title, node.x!, node.y! + r + LABEL_SIZE / scale);
          }

          ctx.globalAlpha = 1;
        }}
        nodePointerAreaPaint={(n, color, ctx) => {
          const node = n as GraphNode;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, radiusOf(node) + 2, 0, 2 * Math.PI);
          ctx.fill();
        }}
      />
    </div>
  );
}