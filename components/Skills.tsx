import { skillGroups } from "@/data/profile";
import { Reveal } from "./Reveal";
import { SkillSphere } from "./SkillSphere";

export function Skills() {
  return (
    <section id="skills">
      <div className="in two mid">
        <div>
          <Reveal as="h2">The stack in orbit</Reveal>
          <p className="lead">Drag the sphere to spin it.</p>
          <dl className="list">
            {skillGroups.map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <SkillSphere />
      </div>
    </section>
  );
}
