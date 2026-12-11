import { LessonModule } from '../types/education';
import { LIFE_SKILLS_MODULES } from './lifeSkillsLessons';
import { MATH_MODULES } from './mathLessons';
import { TURKISH_MODULES } from './turkishLessons';

export const FIRST_GRADE_MODULES: LessonModule[] = [
  ...MATH_MODULES,
  ...TURKISH_MODULES,
  ...LIFE_SKILLS_MODULES,
];
