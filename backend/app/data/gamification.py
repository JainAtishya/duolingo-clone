"""Seed definitions for unlockable achievements and leaderboard competitors."""

from typing import Any

ACHIEVEMENTS_DATA: list[dict[str, str]] = [
    {
        "code": "streak_3",
        "title": "Wildfire",
        "description": "Reach a 5 day streak",
        "icon_name": "flame",
    },
    {
        "code": "xp_100",
        "title": "Sage",
        "description": "Earn 100 XP",
        "icon_name": "zap",
    },
    {
        "code": "first_lesson",
        "title": "Champion",
        "description": "Complete your very first lesson",
        "icon_name": "shield",
    },
    {
        "code": "lessons_5",
        "title": "Scholar",
        "description": "Complete 10 different lessons",
        "icon_name": "trophy",
    },
    {
        "code": "perfect_lesson",
        "title": "Sharpshooter",
        "description": "Finish 3 lessons with 100% accuracy",
        "icon_name": "target",
    },
]

LEADERBOARD_PEERS: list[dict[str, Any]] = [
    {"username": "marie_paris", "display_name": "Marie L.", "avatar_color": "#CE82FF", "xp": 340, "streak_days": 12},
    {"username": "lucas_berlin", "display_name": "Lucas M.", "avatar_color": "#1CB0F6", "xp": 220, "streak_days": 7},
    {"username": "priya_codes", "display_name": "Priya S.", "avatar_color": "#FF9600", "xp": 145, "streak_days": 5},
    {"username": "kenji_lang", "display_name": "Kenji T.", "avatar_color": "#FF4B4B", "xp": 90, "streak_days": 4},
    {"username": "sofia_r", "display_name": "Sofia R.", "avatar_color": "#FFC800", "xp": 50, "streak_days": 2},
    {"username": "noah_k", "display_name": "Noah K.", "avatar_color": "#2B70C9", "xp": 30, "streak_days": 1},
    {"username": "emma_w", "display_name": "Emma W.", "avatar_color": "#FF86D0", "xp": 15, "streak_days": 1},
]
