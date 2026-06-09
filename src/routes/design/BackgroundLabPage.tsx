import { Link, Navigate, useParams } from "react-router-dom";

type BackgroundConcept = {
  category: "Liminal" | "Echo Pings" | "Mirror" | "Cloud Field" | "Knife Edge" | "Deep Vapor";
  name: string;
  slug: string;
  note: string;
};

const backgroundConcepts: BackgroundConcept[] = [
  {
    category: "Liminal",
    name: "Cold Meadow",
    slug: "cold-meadow",
    note: "empty field, far-off sound, pale morning haze"
  },
  {
    category: "Liminal",
    name: "Distant Ridge",
    slug: "distant-ridge",
    note: "layered mountain silhouettes with soft cyan air"
  },
  {
    category: "Liminal",
    name: "Whiteout Basin",
    slug: "whiteout-basin",
    note: "comforting cold space with barely-there horizon"
  },
  {
    category: "Echo Pings",
    name: "Quiet Sonar",
    slug: "quiet-sonar",
    note: "slow circular scan from a single low signal"
  },
  {
    category: "Echo Pings",
    name: "Multi Ping",
    slug: "multi-ping",
    note: "overlapping signal rings from several origin points"
  },
  {
    category: "Echo Pings",
    name: "Radar Veil",
    slug: "radar-veil",
    note: "geometric sweep, thin grid, restrained motion"
  },
  {
    category: "Knife Edge",
    name: "Knife Edge 1",
    slug: "knife-edge",
    note: "thin reflection planes and sharp light seams"
  },
  {
    category: "Knife Edge",
    name: "Knife Edge 2",
    slug: "knife-edge-2",
    note: "same sharp glass language, wider diagonal field"
  },
  {
    category: "Knife Edge",
    name: "Knife Edge 3",
    slug: "knife-edge-3",
    note: "cooler, darker edge with tighter mirrored seams"
  },
  {
    category: "Knife Edge",
    name: "Knife Edge 4",
    slug: "knife-edge-4",
    note: "almost white, minimal glint, high negative space"
  },
  {
    category: "Knife Edge",
    name: "Knife Edge 5",
    slug: "knife-edge-5",
    note: "faint horizontal reflection with the knife edge intact"
  },
  {
    category: "Mirror",
    name: "Shimmer Glass",
    slug: "shimmer-glass",
    note: "soft metallic panels with glints and sheen"
  },
  {
    category: "Mirror",
    name: "Reflection Pool",
    slug: "reflection-pool",
    note: "horizontal mirrored ripples and frosted depth"
  },
  {
    category: "Cloud Field",
    name: "Orbital Cloud",
    slug: "orbital-cloud",
    note: "inside a slow cloud with suspended debris"
  },
  {
    category: "Deep Vapor",
    name: "Deep Vapor 1",
    slug: "deep-vapor",
    note: "dark-blue pocket of mist with cyan lift"
  },
  {
    category: "Deep Vapor",
    name: "Deep Vapor 2",
    slug: "deep-vapor-2",
    note: "slow cosmic cloud layers with stronger depth"
  },
  {
    category: "Deep Vapor",
    name: "Deep Vapor 3",
    slug: "deep-vapor-3",
    note: "thicker dust field, darker center, brighter edge lift"
  },
  {
    category: "Deep Vapor",
    name: "Deep Vapor 4",
    slug: "deep-vapor-4",
    note: "soft cloud tunnel with cold cyan volume"
  },
  {
    category: "Deep Vapor",
    name: "Deep Vapor 5",
    slug: "deep-vapor-5",
    note: "subtle star-dust motion and layered vapor shadows"
  },
  {
    category: "Cloud Field",
    name: "Soft Debris",
    slug: "soft-debris",
    note: "organic pieces drifting through white-gray space"
  }
];

export function BackgroundLabPage() {
  const { slug } = useParams();
  const selected = slug ? backgroundConcepts.find((concept) => concept.slug === slug) : undefined;

  if (slug && !selected) return <Navigate to="/ui/background" replace />;

  if (selected) {
    return (
      <main className={`ui-background-page ui-background-${selected.slug}`}>
        <BackgroundLayers slug={selected.slug} />
        <nav className="ui-background-nav" aria-label="Background examples">
          <Link to="/ui/background">All backgrounds</Link>
          <span>{selected.category}</span>
          <strong>{selected.name}</strong>
        </nav>
      </main>
    );
  }

  return (
    <main className="ui-background-index">
      <header className="ui-background-index-header">
        <p>ECHOWRITE BACKDROP LAB</p>
        <h1>CSS backgrounds that feel like echo, reflection, cold air, and distant signal.</h1>
      </header>

      <section className="ui-background-grid" aria-label="Background examples">
        {backgroundConcepts.map((concept) => (
          <Link className="ui-background-card" to={`/ui/background/${concept.slug}`} key={concept.slug}>
            <div className={`ui-background-preview ui-background-${concept.slug}`}>
              <BackgroundLayers slug={concept.slug} />
            </div>
            <div className="ui-background-card-copy">
              <span>{concept.category}</span>
              <h2>{concept.name}</h2>
              <p>{concept.note}</p>
              <code>/ui/background/{concept.slug}</code>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}

function BackgroundLayers({ slug }: { slug: string }) {
  return (
    <div className="ui-background-layers" aria-hidden="true">
      <span className={`ui-bg-layer ui-bg-${slug}-a`} />
      <span className={`ui-bg-layer ui-bg-${slug}-b`} />
      <span className={`ui-bg-layer ui-bg-${slug}-c`} />
      <span className={`ui-bg-layer ui-bg-${slug}-d`} />
    </div>
  );
}
