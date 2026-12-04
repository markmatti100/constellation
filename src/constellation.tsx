import { useMemo } from "react";
import * as d3 from "d3";
import type { ReactElement } from "react";
import type { Contact, GroupBy } from "./types";

type TreeNode = { 
    id?: string; 
    name: string; 
    value?: number; 
    children?: TreeNode[] 
};

type Props = { 
    contacts: Contact[];
    groupBy: GroupBy; 
    width?: number; 
    height?: number };

// D3 would use this to check how much space each node takes up
function getNodeValue(node: TreeNode): number {
    // strict equality
    if (node.value === undefined) {
        return 0;
    }
    return node.value;
}


// Sort the contacts into piles, one pile per company.
function groupByCompany(contacts: Contact[]): Map<string, Contact[]> {
	const groups = new Map<string, Contact[]>();

	for (const contact of contacts) {
		let pile = groups.get(contact.company);

		// First time we see this company: start a new empty pile for it.
		if (pile === undefined) {
			pile = [];
			groups.set(contact.company, pile);
		}
		pile.push(contact);
	}
	return groups;
}

// turn the piles into a tree: root -> companies -> people for D3 layout
function buildTree(groups: Map<string, Contact[]>): TreeNode {
	const companyNodes: TreeNode[] = [];
	// Each entry in the Map is a pair: the company name and its list of people.
	for (const [companyName, people] of groups) {
		const personNodes: TreeNode[] = [];

		for (const person of people) {
			const personNode: TreeNode = {
				id: person.id,
				name: person.name,
				value: 1,
			};
			personNodes.push(personNode);
		}

		const companyNode: TreeNode = {
			name: companyName,
			children: personNodes,
		};
		companyNodes.push(companyNode);
	}

	const rootNode: TreeNode = {
		name: "root",
		children: companyNodes,
	};
	return rootNode;
}

// Used to ask D3 where every circle should go.
function calculateLayout(contacts: Contact[], width: number, height: number) {
	const groups = groupByCompany(contacts);
	const tree = buildTree(groups);

	const hierarchy = d3.hierarchy<TreeNode>(tree);
	hierarchy.sum(getNodeValue);

	const packLayout = d3.pack<TreeNode>();
	packLayout.size([width, height]);
	packLayout.padding(16);

	return packLayout(hierarchy);
}

export default function Constellation({ contacts, width = 800, height = 800 }: Props) {
    const root = calculateLayout(contacts, width, height);

// Build one drawing per company, each containing a dot for every person.
	const companyDrawings: ReactElement[] = [];

	const companies = root.children;
	if (companies !== undefined) {
		for (const company of companies) {
            const personLines: ReactElement[] = [];
			const personDots: ReactElement[] = [];

			const people = company.children;
			if (people !== undefined) {

				for (let i = 0; i < people.length - 1; i++) {
					const current = people[i];
					const next = people[i + 1];

					const line = (
						<line
							key={"line-" + i}
							x1={current.x}
							y1={current.y}
							x2={next.x}
							y2={next.y}
							stroke="#6f86c9"
							strokeOpacity={0.6}
							strokeWidth={1}
						/>
					);
					personLines.push(line);
				}

				for (const person of people) {
					const dot = (
						<circle
							key={person.data.id}
							cx={person.x}
							cy={person.y}
							r={5}
							fill="#fff"
						>
							<title>{person.data.name}</title>
						</circle>
					);
					personDots.push(dot);
				}
			}

			const companyGroup = (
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
                    {personLines}
					{personDots}
				</g>
			);
			companyDrawings.push(companyGroup);
		}
	}

	const viewBoxWidth = width + 80;
	const viewBoxHeight = height + 80;
	const viewBox = "-40 -40 " + viewBoxWidth + " " + viewBoxHeight;

	const svgStyle = { width: "100%", height: "100vh" };

	return (
		<svg viewBox={viewBox} style={svgStyle}>
			{companyDrawings}
		</svg>
	);
}