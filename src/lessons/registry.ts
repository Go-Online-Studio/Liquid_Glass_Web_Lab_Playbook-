import type { ComponentType } from "react";
import type { LessonDefinition } from "../types/lesson";
import { Lesson01Page } from "./lesson-01-edge-blur-marquee/Lesson01Page";
import { lesson01Data } from "./lesson-01-edge-blur-marquee/data/lesson01Data";
import { Lesson02Page } from "./lesson-02-liquid-glass-svg/Lesson02Page";
import { lesson02Data } from "./lesson-02-liquid-glass-svg/data/lesson02Data";
import { Lesson03Page } from "./lesson-03-webgl2-liquid-lens/Lesson03Page";
import { lesson03Data } from "./lesson-03-webgl2-liquid-lens/data/lesson03Data";
import { Lesson04Page } from "./lesson-04-webgpu-tsl-hero/Lesson04Page";
import { lesson04Data } from "./lesson-04-webgpu-tsl-hero/data/lesson04Data";

export interface LessonRegistryItem {
  meta: LessonDefinition;
  Page: ComponentType;
}

export const LESSONS: LessonRegistryItem[] = [
  { meta: lesson01Data, Page: Lesson01Page },
  { meta: lesson02Data, Page: Lesson02Page },
  { meta: lesson03Data, Page: Lesson03Page },
  { meta: lesson04Data, Page: Lesson04Page },
];
