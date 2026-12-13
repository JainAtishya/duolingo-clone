/**
 * Centralized typed REST client for the FastAPI backend.
 * Keeping all fetch logic here avoids duplicating base URLs, headers, and error parsing across components.
 */

import type {
  Achievement,
  AnswerCheckResponse,
  AnswerValue,
  LeaderboardResponse,
  LearningPath,
  LessonCompleteResponse,
  LessonDetail,
  UserProfile,
} from "@/types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(
  /\/$/,
  "",
);

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    // Never cache learner state (hearts, XP, streak) so UI always reflects latest DB values.
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data.detail === "string" && data.detail) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return data as T;
}

export const api = {
  getProfile: (): Promise<UserProfile> => request("/api/users/me"),

  updateDailyGoal: (daily_xp_goal: number): Promise<UserProfile> =>
    request("/api/users/me/daily-goal", {
      method: "PATCH",
      body: JSON.stringify({ daily_xp_goal }),
    }),

  refillHearts: (method: "gems" | "practice"): Promise<UserProfile> =>
    request("/api/users/me/hearts/refill", {
      method: "POST",
      body: JSON.stringify({ method }),
    }),

  simulateStreak: (days_ahead = 1): Promise<UserProfile> =>
    request("/api/users/me/streak/simulate", {
      method: "POST",
      body: JSON.stringify({ days_ahead }),
    }),

  switchCourse: (course_id: number): Promise<UserProfile> =>
    request("/api/users/me/course", {
      method: "PUT",
      body: JSON.stringify({ course_id }),
    }),

  getPath: (): Promise<LearningPath> => request("/api/path"),

  getLesson: (lessonId: number): Promise<LessonDetail> =>
    request(`/api/lessons/${lessonId}`),

  checkAnswer: (
    lessonId: number,
    exercise_id: number,
    answer: AnswerValue,
  ): Promise<AnswerCheckResponse> =>
    request(`/api/lessons/${lessonId}/check`, {
      method: "POST",
      body: JSON.stringify({ exercise_id, answer }),
    }),

  completeLesson: (
    lessonId: number,
    correct_count: number,
    total_count: number,
  ): Promise<LessonCompleteResponse> =>
    request(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      body: JSON.stringify({ correct_count, total_count }),
    }),

  getLeaderboard: (limit = 20): Promise<LeaderboardResponse> =>
    request(`/api/leaderboard?limit=${limit}`),

  getAchievements: (): Promise<Achievement[]> => request("/api/achievements"),
};
