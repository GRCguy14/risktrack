import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed().optional(),
      createdAt: i.number().indexed(),
    }),
    profiles: i.entity({
      displayName: i.string(),
      role: i.string().indexed(),
      disabled: i.boolean().optional().indexed(),
      createdAt: i.number().indexed(),
    }),
    risks: i.entity({
      title: i.string(),
      description: i.string(),
      mitigation: i.string().optional(),
      category: i.string().indexed(),
      likelihood: i.number(),
      impact: i.number(),
      riskScore: i.number().indexed(),
      severity: i.string().indexed(),
      status: i.string().indexed(),
      dueAt: i.number().indexed().optional(),
      createdAt: i.number().indexed(),
      updatedAt: i.number().indexed(),
    }),
    comments: i.entity({
      text: i.string(),
      createdAt: i.number().indexed(),
    }),
    teams: i.entity({
      name: i.string().indexed(),
      description: i.string().optional(),
      createdAt: i.number().indexed(),
    }),
  },
  links: {
    userProfiles: {
      forward: { on: "profiles", has: "one", label: "user" },
      reverse: { on: "$users", has: "one", label: "profile" },
    },
    riskOwners: {
      forward: { on: "risks", has: "one", label: "owner", required: true },
      reverse: { on: "profiles", has: "many", label: "ownedRisks" },
    },
    riskCreators: {
      forward: { on: "risks", has: "one", label: "createdBy", required: true },
      reverse: { on: "profiles", has: "many", label: "createdRisks" },
    },
    riskComments: {
      forward: { on: "comments", has: "one", label: "risk", required: true },
      reverse: { on: "risks", has: "many", label: "comments" },
    },
    commentAuthors: {
      forward: { on: "comments", has: "one", label: "author", required: true },
      reverse: { on: "profiles", has: "many", label: "comments" },
    },
    teamMembers: {
      forward: { on: "profiles", has: "one", label: "team" },
      reverse: { on: "teams", has: "many", label: "members" },
    },
    teamRisks: {
      forward: { on: "risks", has: "one", label: "team" },
      reverse: { on: "teams", has: "many", label: "risks" },
    },
  },
  rooms: {
    risks: {
      presence: i.entity({}),
    },
  },
});

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;

