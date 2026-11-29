// The only entry point for facts. Parsed at module load, so invalid data fails the build.
import universitiesJson from "@data/universities.json";
import testsJson from "@data/tests.json";
import scholarshipsJson from "@data/scholarships.json";
import roadmapJson from "@data/roadmap.json";
import careersJson from "@data/careers.json";
import resourcesJson from "@data/resources.json";
import boardsJson from "@data/boards.json";
import {
  BoardsFileSchema,
  CareersFileSchema,
  ResourcesFileSchema,
  RoadmapFileSchema,
  ScholarshipsFileSchema,
  TestsFileSchema,
  UniversitiesFileSchema,
} from "./schemas";

const uni = UniversitiesFileSchema.parse(universitiesJson);
const tests = TestsFileSchema.parse(testsJson);
const sch = ScholarshipsFileSchema.parse(scholarshipsJson);
const roadmap = RoadmapFileSchema.parse(roadmapJson);
const careers = CareersFileSchema.parse(careersJson);
const resources = ResourcesFileSchema.parse(resourcesJson);
const boards = BoardsFileSchema.parse(boardsJson);

export const lastResearched = uni.meta.lastResearched;

export const getUniversities = () => uni.universities;
export const getUniversity = (id: string) => uni.universities.find((u) => u.id === id);
export const getTests = () => tests.tests;
export const getTest = (id: string) => tests.tests.find((t) => t.id === id);
export const getScholarships = () => sch.scholarships;
export const getScholarship = (id: string) => sch.scholarships.find((s) => s.id === id);
export const getRoadmap = () => roadmap;
export const getCareers = () => careers;
export const getField = (id: string) => careers.fields.find((f) => f.id === id);
export const getResources = () => resources.resources;
export const getYoutube = (testId: string) => resources.youtube.filter((y) => y.forTests.includes(testId));
export const getAllYoutube = () => resources.youtube;
export const getBoards = () => boards;
export const getBoard = (id: string) => boards.boards.find((b) => b.id === id);
