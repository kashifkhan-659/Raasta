import { z } from "zod";

// ---------- shared ----------
export const StageSchema = z.enum(["matric", "hssc-1", "hssc-2", "completed"]);
export const FieldIdSchema = z.enum(["medical", "engineering", "computing", "business", "sciences", "social-sciences"]);
export const ConfidenceSchema = z.enum(["high", "medium", "low"]);
export const HsscBasisSchema = z.enum(["part1", "full", "part1-or-full", "unknown"]);

export const SourceSchema = z.object({
  url: z.url(),
  kind: z.enum(["official", "secondary"]),
  note: z.string().optional(),
});

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// ---------- universities ----------
export const FormulaSchema = z.object({
  id: z.string(),
  label: z.string(),
  fields: z.array(FieldIdSchema),
  weights: z.object({
    ssc: z.number().min(0).max(100).nullable(),
    hssc: z.number().min(0).max(100).nullable(),
    test: z.number().min(0).max(100).nullable(),
  }),
  hsscBasis: HsscBasisSchema,
  testIds: z.array(z.string()),
  testScoreType: z.enum(["marks", "percentile"]),
  defaultTestTotal: z.number().positive().nullable(),
  computable: z.boolean(),
  minSSC: z.number().optional(),
  minHSSC: z.number().optional(),
  minAggregate: z.number().optional(),
  testPassPct: z.number().optional(),
  notes: z.string().optional(),
});

export const ContactSchema = z.object({
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  page: z.url().nullable().optional(),
  sourceUrl: z.url(),
});

export const UniversitySchema = z.object({
  id: z.string(),
  name: z.string(),
  fullName: z.string(),
  city: z.string(),
  sector: z.string(),
  fields: z.array(FieldIdSchema),
  fieldsNote: z.string().optional(),
  admissionsUrl: z.url(),
  applyUrl: z.url().optional(),
  contact: ContactSchema.nullable(),
  formulas: z.array(FormulaSchema),
  noFormula: z.boolean().optional(),
  admissionNote: z.string().optional(),
  testIds: z.array(z.string()).optional(),
  minEligibility: z.string().optional(),
  groupRules: z.array(z.string()).optional(),
  confidence: ConfidenceSchema,
  verifyNote: z.string(),
  sources: z.array(SourceSchema).min(1),
  lastVerified: IsoDate,
});

export const UniversitiesFileSchema = z.object({
  meta: z.object({ lastResearched: IsoDate }),
  universities: z.array(UniversitySchema),
});

// ---------- tests ----------
export const EntryTestSchema = z.object({
  id: z.string(),
  name: z.string(),
  conductedBy: z.string(),
  officialUrl: z.url().nullable(),
  noticeUrl: z.url().optional(),
  usedBy: z.array(z.string()),
  cycle: z.string().optional(),
  format: z
    .object({
      mcqs: z.number().optional(),
      totalMarks: z.number().optional(),
      marksPerMcq: z.number().optional(),
      durationMin: z.number().optional(),
      negativeMarking: z.boolean().optional(),
      calculator: z.boolean().optional(),
      mode: z.string().optional(),
      passPct: z.number().optional(),
    })
    .optional(),
  sections: z
    .array(
      z.object({
        stream: z.string(),
        parts: z.array(
          z.object({
            subject: z.string(),
            mcqs: z.number().optional(),
            weightPct: z.number().optional(),
            marks: z.number().optional(),
          }),
        ),
      }),
    )
    .optional(),
  categories: z.array(z.string()).optional(),
  passMarks: z.object({ mbbsPct: z.number(), bdsPct: z.number(), confidence: ConfidenceSchema }).optional(),
  attempts: z.string().optional(),
  scoring: z.string().optional(),
  subjectsNote: z.string().optional(),
  confidence: ConfidenceSchema,
  notes: z.string().optional(),
  sources: z.array(SourceSchema).min(1),
  todo: z.array(z.string()).optional(),
});

export const TestsFileSchema = z.object({
  meta: z.object({ lastResearched: IsoDate }),
  tests: z.array(EntryTestSchema),
});

// ---------- scholarships ----------
export const ScholarshipSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.string(),
  type: z.string(),
  region: z.enum(["national", "punjab", "university"]),
  universityId: z.string().optional(),
  stages: z.array(StageSchema).min(1),
  whoCanApply: z.array(z.string()),
  benefits: z.array(z.string()),
  howToApply: z.string(),
  applyUrl: z.url().nullable(),
  checkUrl: z.url().nullable(),
  statusNote: z.string().optional(),
  contact: z
    .object({ email: z.string().optional(), phone: z.string().optional(), sourceUrl: z.url() })
    .optional(),
  confidence: ConfidenceSchema,
  sources: z.array(SourceSchema).min(1),
  lastManualCheck: IsoDate,
  todo: z.array(z.string()).optional(),
});

export const ScholarshipsFileSchema = z.object({
  meta: z.object({ lastResearched: IsoDate }),
  scholarships: z.array(ScholarshipSchema),
});

// ---------- roadmap ----------
export const MilestoneSchema = z.object({
  id: z.string(),
  stage: StageSchema,
  fields: z.array(z.union([FieldIdSchema, z.literal("all")])),
  kind: z.enum(["fact", "advice", "derived"]),
  derive: z.enum(["matricWeights", "part1Users"]).optional(),
  title: z.string(),
  body: z.string(),
  sources: z.array(z.url()).optional(),
  confidence: ConfidenceSchema.optional(),
  domicile: z.array(z.string()).optional(),
});

export const RoadmapFileSchema = z.object({
  meta: z.object({ lastResearched: IsoDate }),
  stages: z.array(z.object({ id: StageSchema, label: z.string(), detail: z.string(), order: z.number() })),
  groupRequirements: z.array(
    z.object({
      field: FieldIdSchema,
      text: z.string(),
      kind: z.literal("fact"),
      confidence: ConfidenceSchema,
      sources: z.array(z.url()).min(1),
    }),
  ),
  milestones: z.array(MilestoneSchema),
  oaLevelMilestones: z.array(
    z.object({
      id: z.string(),
      kind: z.literal("fact"),
      title: z.string(),
      body: z.string(),
      sources: z.array(z.url()).min(1),
      confidence: ConfidenceSchema,
    }),
  ),
});

// ---------- careers ----------
export const CareersFileSchema = z.object({
  fields: z.array(
    z.object({ id: FieldIdSchema, name: z.string(), summary: z.string(), testIds: z.array(z.string()) }),
  ),
  quiz: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      options: z
        .array(z.object({ text: z.string(), points: z.partialRecord(FieldIdSchema, z.number()) }))
        .min(2),
    }),
  ),
});

// ---------- resources ----------
export const ResourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.string(),
  provider: z.string(),
  url: z.url(),
  free: z.boolean(),
  forStages: z.array(StageSchema).optional(),
  forBoards: z.array(z.string()).optional(),
  forTests: z.array(z.string()).optional(),
  note: z.string().optional(),
  sources: z.array(z.url()),
  verifiedOn: IsoDate.nullable(),
});

export const YoutubeSchema = z.object({
  id: z.string(),
  title: z.string(),
  youtubeTitle: z.string(),
  channel: z.string(),
  channelUrl: z.url(),
  note: z.string().optional(),
  kind: z.enum(["playlist", "video"]),
  category: z.enum(["past-papers", "marathon", "mock-test", "lectures"]),
  url: z.url().refine((u) => u.startsWith("https://www.youtube.com/"), "YouTube links only"),
  forTests: z.array(z.string()).min(1),
  videosAtCheck: z.number().int().positive().optional(),
  verifiedOn: IsoDate,
  verifiedBy: z.string(),
});

export const ResourcesFileSchema = z.object({
  resources: z.array(ResourceSchema),
  youtube: z.array(YoutubeSchema),
});

// ---------- boards ----------
export const BoardsFileSchema = z.object({
  systems: z.array(z.object({ id: z.enum(["pk-boards", "cambridge"]), label: z.string() })),
  boards: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      system: z.enum(["pk-boards", "cambridge"]),
      group: z.string(),
      priority: z.number(),
      url: z.url().optional(),
      equivalenceUrl: z.url().optional(),
    }),
  ),
  groups: z.object({
    ssc: z.array(z.object({ id: z.string(), label: z.string() })),
    hssc: z.array(z.object({ id: z.string(), label: z.string(), fields: z.array(FieldIdSchema) })),
  }),
  domiciles: z.array(z.string()),
});

// ---------- profile (client state + API body) ----------
export const MarksSchema = z
  .object({ obtained: z.number().finite().min(0), total: z.number().finite().positive() })
  .refine((m) => m.obtained <= m.total, { message: "Obtained can't be more than total" });

export const PercentileSchema = z.object({ percentile: z.number().finite().min(0).max(100) });
export const TestScoreSchema = z.union([MarksSchema, PercentileSchema]);

export const ProfileSchema = z.object({
  stage: StageSchema,
  system: z.enum(["pk-boards", "cambridge"]),
  boardId: z.string().max(40),
  sscGroup: z.string().max(40).optional(),
  hsscGroup: z.string().max(40).optional(),
  domicile: z.string().max(40).optional(),
  fields: z.array(FieldIdSchema).min(1).max(2),
  shortlist: z.array(z.string().max(40)).max(6).optional(),
  marks: z
    .object({
      ssc: MarksSchema.optional(),
      hssc: MarksSchema.and(z.object({ basis: z.enum(["part1", "full"]) })).optional(),
      tests: z
        .record(z.string().max(40), TestScoreSchema)
        .refine((r) => Object.keys(r).length <= 10, { message: "Too many tests" })
        .optional(),
      isEstimate: z.boolean(),
    })
    .optional(),
  isSample: z.boolean().optional(),
});

// ---------- API bodies ----------
export const ScholarshipCheckBodySchema = z.object({ id: z.string().min(1).max(60) });
export const SummaryBodySchema = z.object({ profile: ProfileSchema });

// ---------- types ----------
export type Stage = z.infer<typeof StageSchema>;
export type FieldId = z.infer<typeof FieldIdSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type Formula = z.infer<typeof FormulaSchema>;
export type University = z.infer<typeof UniversitySchema>;
export type EntryTest = z.infer<typeof EntryTestSchema>;
export type Scholarship = z.infer<typeof ScholarshipSchema>;
export type Milestone = z.infer<typeof MilestoneSchema>;
export type Roadmap = z.infer<typeof RoadmapFileSchema>;
export type Careers = z.infer<typeof CareersFileSchema>;
export type Resource = z.infer<typeof ResourceSchema>;
export type YoutubeLink = z.infer<typeof YoutubeSchema>;
export type Boards = z.infer<typeof BoardsFileSchema>;
export type Marks = z.infer<typeof MarksSchema>;
export type TestScore = z.infer<typeof TestScoreSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
