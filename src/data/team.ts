export interface TeamMember {
  id?: number;
  name: string;
  role: string;
  division: string;
  bio?: string;
  photo?: string;
  github?: string;
  linkedin?: string;
  instagram?: string;
}

export interface TeamGroup {
  category: string;
  members: TeamMember[];
}

export const members: TeamMember[] = [
  // Faculty Advisors
  {
    name: "Dr. G. Shobha",
    role: "Professor & Head of Dept, CSE",
    division: "Faculty Advisors",
    linkedin: "https://linkedin.com"
  },
  {
    name: "Dr. K. G. Srinivasa",
    role: "Faculty Coordinator, Accelerate",
    division: "Faculty Advisors",
    linkedin: "https://linkedin.com"
  },
  // Core Team
  { name: "Megha", role: "President", division: "Core Team" },
  { name: "Sutej", role: "Vice President", division: "Core Team" },
  { name: "Ayush", role: "Vice President", division: "Core Team" },
  { name: "Sudeep", role: "Secretary", division: "Core Team" },
  { name: "Rayyan", role: "Secretary", division: "Core Team" },
  { name: "Harshita", role: "Finance & Sponsorship Head", division: "Core Team" },
  { name: "Ansh", role: "Treasurer", division: "Core Team" },
  { name: "Noyonika", role: "Design Head", division: "Core Team" },
  { name: "Shreyas Kale", role: "Media Head", division: "Core Team" },
  { name: "Sandesh", role: "CP Head", division: "Core Team" },
  { name: "Vaibhav Rathod", role: "Dev Head", division: "Core Team" },
  { name: "Kasvi", role: "AIML Head", division: "Core Team" },
  { name: "Gurupranesh", role: "Cybersecurity Head", division: "Core Team" }
];

/** Derived grouping kept for compatibility with older imports. */
export const teamGroups: TeamGroup[] = Array.from(
  members.reduce((acc, member) => {
    const group = acc.get(member.division) ?? { category: member.division, members: [] };
    group.members.push(member);
    acc.set(member.division, group);
    return acc;
  }, new Map<string, TeamGroup>()).values()
);
