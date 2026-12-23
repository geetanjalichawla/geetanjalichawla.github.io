import { projects } from "@/data/profile";
import { nb } from "@/lib/text";
import { FlowDiagram } from "./FlowDiagram";
import { Reveal } from "./Reveal";

export function Projects() {
  return (
    <section id="projects">
      <div className="in">
        <Reveal as="h2">Projects</Reveal>
        {projects.map((project, i) => (
          <Reveal key={project.title} as="article" className={i % 2 ? "glass proj flip" : "glass proj"}>
            <div>
              <h3>{project.title}</h3>
              <p>{nb(project.text)}</p>
              <dl>
                {project.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{nb(stat.value)}</dt>
                    <dd>{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <FlowDiagram {...project.diagram} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
