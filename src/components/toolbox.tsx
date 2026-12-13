import {
  Activity,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  Cloud,
  Cpu,
  Languages,
  type LucideIcon,
  MessagesSquare,
  Route,
} from "lucide-react";
import {
  type SimpleIcon,
  siDjango,
  siDocker,
  siExpress,
  siFlutter,
  siGithubactions,
  siGo,
  siGraphql,
  siJavascript,
  siKubernetes,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siPytorch,
  siRabbitmq,
  siReact,
  siRust,
  siSentry,
  siTerraform,
  siTypescript,
} from "simple-icons";

type Tool = SimpleIcon | { title: string; icon: LucideIcon; hex: string };
const groups = [
  ["Languages", [siTypescript, siPython, siRust, siGo, siJavascript]],
  [
    "Frameworks",
    [siReact, siNextdotjs, siNodedotjs, siExpress, siDjango, siFlutter],
  ],
  [
    "Data & cloud",
    [
      siPostgresql,
      siMongodb,
      siGraphql,
      siRabbitmq,
      { title: "AWS", icon: Cloud, hex: "F08B22" },
      siDocker,
      siKubernetes,
      siTerraform,
      siGithubactions,
      siSentry,
      { title: "CloudWatch", icon: Activity, hex: "AC48A0" },
    ],
  ],
  [
    "AI & ML",
    [
      siPytorch,
      { title: "MLX", icon: Cpu, hex: "4A789B" },
      { title: "AI agents", icon: Bot, hex: "E15C2C" },
      { title: "LLMs", icon: MessagesSquare, hex: "74845A" },
      { title: "Machine learning", icon: BrainCircuit, hex: "7A61C6" },
      { title: "Data science", icon: ChartNoAxesCombined, hex: "3586A3" },
      { title: "Model evaluation and routing", icon: Route, hex: "BD6549" },
    ],
  ],
] as const satisfies ReadonlyArray<readonly [string, readonly Tool[]]>;

function Mark({ tool }: { tool: Tool }) {
  const color = ["000000", "111111", "121212", "092E20", "362D59"].includes(
    tool.hex,
  )
    ? "currentColor"
    : `#${tool.hex}`;
  if ("icon" in tool)
    return <tool.icon aria-hidden="true" size={23} color={color} />;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={color}
      width={23}
      height={23}
    >
      <path d={tool.path} />
    </svg>
  );
}

export function Toolbox() {
  return (
    <section className="toolbox" id="skills" aria-labelledby="skills-title">
      <h3 id="skills-title">Tools and languages</h3>
      {groups.map(([name, tools], i) => (
        <details key={name} name="toolbox" open={i === 0}>
          <summary>
            {name}
            <span aria-hidden="true">
              {tools.slice(0, 4).map((tool) => (
                <Mark key={tool.title} tool={tool} />
              ))}
            </span>
          </summary>
          <ul>
            {tools.map((tool) => (
              <li key={tool.title}>
                <Mark tool={tool} />
                {tool.title}
              </li>
            ))}
          </ul>
        </details>
      ))}
      <p className="spoken">
        <Languages size={19} aria-hidden="true" /> English, Hindi, Punjabi and
        conversational Japanese
      </p>
    </section>
  );
}
