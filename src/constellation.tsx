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
    }   
};