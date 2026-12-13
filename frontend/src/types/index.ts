/**
 * TypeScript contracts mirroring backend Pydantic schemas 1-to-1.
 * Keeping these centralized lets TypeScript catch API shape mismatches at compile time.
 */

export type ExerciseType =
  | "multiple_choice"
  | "word_bank"
  | "match_pairs"
  | "fill_blank"
  | "type_answer";

export type SkillStatus = "locked" | "available" | "completed";

export type AnswerValue = string | string[] | Record<string, string>;

export interface CourseSummary {
  id: number;
  slug: string;
  title: string;
  language_code: string;
  flag_emoji: string;
  description: string;
  is_active: boolean;
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon_name: string;
  unlocked: boolean;
  unlocked_at: string | null;
  level: number;
  progress: number;
  target: number;
}

export interface UserProfile {
  id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  active_course_id: number | null;
  xp: number;
  gems: number;
  hearts: number;
  max_hearts: number;
  next_heart_in_seconds: number | null;
  streak_days: number;
  longest_streak: number;
  last_activity_date: string | null;
  daily_xp_goal: number;
  daily_xp_today: number;
  completed_lessons_count: number;
  achievements_count: number;
  joined_at: string;
  current_league: string;
  top_3_finishes: number;
}

export interface LessonNode {
  id: number;
  title: string;
  lesson_number: number;
  xp_reward: number;
  is_completed: boolean;
  best_score: number | null;
  is_locked: boolean;
}

export interface SkillNode {
  id: number;
  title: string;
  description: string;
  icon_name: string;
  order_index: number;
  status: SkillStatus;
  completed_lessons: number;
  total_lessons: number;
  crowns: number;
  lessons: LessonNode[];
}

export interface Unit {
  id: number;
  title: string;
  description: string;
  order_index: number;
  color_hex: string;
  skills: SkillNode[];
}

export interface LearningPath {
  course: CourseSummary;
  available_courses: CourseSummary[];
  units: Unit[];
}

export interface ExercisePayload {
  choices?: string[];
  words?: string[];
  left_items?: string[];
  right_items?: string[];
  placeholder?: string;
}

export interface Exercise {
  id: number;
  order_index: number;
  exercise_type: ExerciseType;
  instruction: string;
  prompt: string;
  audio_text: string | null;
  hint: string | null;
  payload: ExercisePayload;
}

export interface LessonDetail {
  id: number;
  skill_id: number;
  skill_title: string;
  title: string;
  lesson_number: number;
  xp_reward: number;
  language_code: string;
  exercises: Exercise[];
}

export interface AnswerCheckResponse {
  exercise_id: number;
  is_correct: boolean;
  correct_answer: AnswerValue;
  hearts_remaining: number;
  out_of_hearts: boolean;
}

export interface LessonCompleteResponse {
  lesson_id: number;
  xp_earned: number;
  total_xp: number;
  gems_earned: number;
  total_gems: number;
  streak_days: number;
  daily_xp_today: number;
  daily_xp_goal: number;
  accuracy: number;
  newly_unlocked_achievements: Achievement[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  xp: number;
  streak_days: number;
  is_current_user: boolean;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  current_user_rank: number;
}

export interface UserPreferences {
  darkMode: boolean;
  soundEffects: boolean;
  animations: boolean;
  motivationalMessages: boolean;
  listeningExercises: boolean;
  statusEmoji: string | null;
}
