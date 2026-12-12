"""Seed curriculum data for the secondary German course to demonstrate multi-course switching."""

from typing import Any

from app.data.exercise_builders import bank, blank, match, mcq, type_answer

GERMAN_COURSE: dict[str, Any] = {
    "slug": "german",
    "title": "German",
    "language_code": "de-DE",
    "flag_emoji": "🇩🇪",
    "description": "Build core German vocabulary for greetings, introductions, and cafés.",
    "units": [
        {
            "title": "Unit 1: German Foundations",
            "description": "Greet people, introduce yourself, and order at a café.",
            "color_hex": "#FF9600",
            "skills": [
                {
                    "title": "Hallo & Basics",
                    "description": "Friendly German greetings and introductions.",
                    "icon_name": "wave",
                    "lessons": [
                        {
                            "title": "First Words",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Danke", "Thank you", ["Please", "Hello", "Thank you", "Goodbye"], audio="Danke"),
                                bank("Good morning", ["Guten", "Morgen"], ["Nacht", "Guten", "Morgen", "Danke"], audio="Guten Morgen"),
                                blank("____, wie geht's?", "Hallo", ["Hallo", "Wasser", "Brot", "Katze"], audio="Hallo, wie geht's?"),
                                match(
                                    {"Hallo": "Hello", "Danke": "Thank you", "Bitte": "Please", "Tschüss": "Goodbye"},
                                    ["Please", "Goodbye", "Hello", "Thank you"],
                                ),
                                type_answer("Thank you", ["Danke", "Danke schön", "Danke schoen"]),
                            ],
                        },
                        {
                            "title": "Introducing Yourself",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Mir geht es gut", "I am doing well", ["My name is Anna", "I am doing well", "Good night", "See you soon"], audio="Mir geht es gut"),
                                bank("I am Anna", ["Ich", "bin", "Anna"], ["bin", "du", "Anna", "Ich"], audio="Ich bin Anna"),
                                blank("Ich ____ Lukas.", "heiße", ["heiße", "trinke", "esse", "bitte"], audio="Ich heiße Lukas."),
                                match(
                                    {"Ich bin": "I am", "Wie geht's?": "How are you?", "Ja": "Yes", "Nein": "No"},
                                    ["No", "How are you?", "Yes", "I am"],
                                ),
                                type_answer("I am Paul", ["Ich bin Paul"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Kaffee & Brot",
                    "description": "Order drinks and learn everyday nouns.",
                    "icon_name": "coffee",
                    "lessons": [
                        {
                            "title": "Food & Drinks",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Wasser", "Water", ["Coffee", "Water", "Bread", "Milk"], audio="Wasser"),
                                bank("I drink water", ["Ich", "trinke", "Wasser"], ["Brot", "Wasser", "trinke", "Ich"], audio="Ich trinke Wasser"),
                                blank("Ein ____, bitte.", "Kaffee", ["Kaffee", "Hund", "Morgen", "Hallo"], audio="Ein Kaffee, bitte."),
                                match(
                                    {"Kaffee": "Coffee", "Wasser": "Water", "Brot": "Bread", "Milch": "Milk"},
                                    ["Bread", "Milk", "Coffee", "Water"],
                                ),
                                type_answer("A coffee, please", ["Ein Kaffee, bitte", "Einen Kaffee, bitte"]),
                            ],
                        },
                        {
                            "title": "Animals & Nouns",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Die Katze", "The cat", ["The dog", "The cat", "The apple", "The bread"], audio="Die Katze"),
                                bank("The dog drinks water", ["Der", "Hund", "trinkt", "Wasser"], ["Wasser", "Katze", "Hund", "trinkt", "Der"], audio="Der Hund trinkt Wasser"),
                                blank("Ich esse einen ____.", "Apfel", ["Apfel", "Kaffee", "Hallo", "Bitte"], audio="Ich esse einen Apfel."),
                                match(
                                    {"Die Katze": "The cat", "Der Hund": "The dog", "Ein Apfel": "An apple", "Guten Appetit": "Enjoy your meal"},
                                    ["Enjoy your meal", "The cat", "An apple", "The dog"],
                                ),
                                type_answer("The dog", ["Der Hund"]),
                            ],
                        },
                    ],
                },
            ],
        },
    ],
}
