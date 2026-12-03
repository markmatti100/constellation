import { useMemo } from "react";
import * as d3 from "d3";
import type { Contact } from "./types";

type TreeNode = { id?: string; name: string; value?: number; children?: TreeNode[] };

type Props = { contacts: Contact[]; width?: number; height?: number };

export default function Constellation({ contacts, width = 800, height = 800 }: Props) {
    const root = useMemo(() => {
        const byCompany = d3.group(contacts, (c) => c.company);

        const tree: TreeNode = {
            name: "root",
            children: Array.from(byCompany, ([company, people]) => ({
                name: company,
                children: people.map((p) => ({ id: p.id, name: p.name, value: 1 })),
            })),
        };
        const hierarchy = d3.hierarchy<TreeNode>(tree).sum((d) => d.value ?? 0);
        return d3.pack<TreeNode>().size([width, height]).padding(16)(hierarchy);
    }, [contacts, width, height]);
    
    // The canvas


  return (
    <svg
      viewBox={`-40 -40 ${width + 80} ${height + 80}`}
      style={{ width: "100%", height: "100vh" }}
    >
      {root.children?.map((company) => (
        <g key={company.data.name}>
          <circle
            cx={company.x}
            cy={company.y}
            r={company.r}
            fill="none"
            stroke="#3b4a7a"
            strokeDasharray="4 4"
          />
          <text
            x={company.x}
            y={company.y - company.r - 8}
            textAnchor="middle"
            fill="#9fb0e0"
            fontSize={14}
          >
            {company.data.name}
          </text>
          {company.children?.map((person) => (
            <circle key={person.data.id} cx={person.x} cy={person.y} r={5} fill="#fff">
              <title>{person.data.name}</title>
            </circle>
          ))}
        </g>
      ))}
    </svg>
  );
}