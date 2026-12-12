"""Seed curriculum data for the primary French course (3 units, 6 skills, 12 lessons)."""

from typing import Any

from app.data.exercise_builders import bank, blank, match, mcq, type_answer

FRENCH_COURSE: dict[str, Any] = {
    "slug": "french",
    "title": "French",
    "language_code": "fr-FR",
    "flag_emoji": "🇫🇷",
    "description": "Learn everyday French from greetings to Paris cafés and travel.",
    "units": [
        {
            "title": "Unit 1: Foundations & Greetings",
            "description": "Say hello, introduce yourself, and talk about people.",
            "color_hex": "#58CC02",
            "skills": [
                {
                    "title": "Greetings",
                    "description": "Essential hellos, goodbyes, and polite phrases.",
                    "icon_name": "wave",
                    "lessons": [
                        {
                            "title": "Hello & Goodbye",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Bonjour", "Hello", ["Hello", "Goodbye", "Please", "Water"], audio="Bonjour", hint="Used during the daytime"),
                                bank("Thank you very much", ["Merci", "beaucoup"], ["beaucoup", "Bonjour", "Merci", "Oui", "Non"], audio="Merci beaucoup"),
                                blank("____, je m'appelle Paul.", "Salut", ["Salut", "Merci", "Eau", "Chat"], audio="Salut, je m'appelle Paul.", hint="Casual 'Hi'"),
                                match(
                                    {"Bonjour": "Hello", "Au revoir": "Goodbye", "Merci": "Thank you", "Oui": "Yes"},
                                    ["Thank you", "Yes", "Hello", "Goodbye"],
                                ),
                                type_answer("Goodbye", ["Au revoir"], hint="Literally 'until we see again'"),
                            ],
                        },
                        {
                            "title": "How Are You?",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Ça va ?", "How are you?", ["Good night", "How are you?", "Excuse me", "Yes, please"], audio="Ça va ?", hint="Common casual greeting"),
                                bank("I am doing well", ["Je", "vais", "bien"], ["bien", "Je", "merci", "vais", "tu"], audio="Je vais bien"),
                                blank("Un café, ____.", "s'il vous plaît", ["s'il vous plaît", "bonne nuit", "de rien", "salut"], audio="Un café, s'il vous plaît.", hint="Polite way to say 'please'"),
                                match(
                                    {"Ça va": "I'm fine", "De rien": "You're welcome", "Bonne nuit": "Good night", "Pardon": "Excuse me"},
                                    ["Excuse me", "I'm fine", "Good night", "You're welcome"],
                                ),
                                type_answer("You're welcome", ["De rien"], hint="Two short words"),
                            ],
                        },
                    ],
                },
                {
                    "title": "People & Basics",
                    "description": "Use pronouns, articles, and talk about pets.",
                    "icon_name": "smile",
                    "lessons": [
                        {
                            "title": "I Am, You Are",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Un garçon", "A boy", ["A girl", "A boy", "A cat", "A woman"], audio="Un garçon"),
                                bank("I am a woman", ["Je", "suis", "une", "femme"], ["femme", "un", "suis", "Je", "une", "homme"], audio="Je suis une femme"),
                                blank("Tu ____ un homme.", "es", ["suis", "es", "est", "une"], audio="Tu es un homme.", hint="Verb être with 'tu'"),
                                match(
                                    {"Je suis": "I am", "Tu es": "You are", "Un homme": "A man", "Une femme": "A woman"},
                                    ["A woman", "I am", "A man", "You are"],
                                ),
                                type_answer("A boy", ["Un garçon", "Un garcon"], hint="Uses the masculine article 'un'"),
                            ],
                        },
                        {
                            "title": "Pets & Articles",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Le chat", "The cat", ["The dog", "The cat", "The apple", "The bread"], audio="Le chat"),
                                bank("It is a dog", ["C'est", "un", "chien"], ["chat", "C'est", "chien", "un", "une"], audio="C'est un chien"),
                                blank("J'aime ____ chats.", "les", ["le", "la", "les", "un"], audio="J'aime les chats.", hint="Plural 'the'"),
                                match(
                                    {"Le chat": "The cat", "Le chien": "The dog", "Une fille": "A girl", "J'aime": "I like"},
                                    ["I like", "The dog", "A girl", "The cat"],
                                ),
                                type_answer("The cat", ["Le chat"], hint="Masculine 'the' + chat"),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 2: Food & Café",
            "description": "Order drinks, pastries, and meals politely in French.",
            "color_hex": "#CE82FF",
            "skills": [
                {
                    "title": "At the Café",
                    "description": "Order coffee, tea, water, and pastries.",
                    "icon_name": "coffee",
                    "lessons": [
                        {
                            "title": "Coffee & Croissants",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("De l'eau", "Some water", ["Some bread", "Some water", "A coffee", "A tea"], audio="De l'eau"),
                                bank("I would like a tea", ["Je", "voudrais", "un", "thé"], ["thé", "un", "café", "Je", "voudrais"], audio="Je voudrais un thé"),
                                blank("Je mange un ____.", "croissant", ["croissant", "eau", "thé", "lait"], audio="Je mange un croissant.", hint="Classic flaky French pastry"),
                                match(
                                    {"Un café": "A coffee", "Un thé": "A tea", "Du pain": "Some bread", "De l'eau": "Some water"},
                                    ["Some water", "A coffee", "Some bread", "A tea"],
                                ),
                                type_answer("A croissant, please", ["Un croissant, s'il vous plaît", "Un croissant s il vous plait", "Un croissant, s'il te plaît"], hint="Start with 'Un croissant'"),
                            ],
                        },
                        {
                            "title": "Ordering Politely",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Le fromage est bon", "The cheese is good", ["The milk is cold", "The cheese is good", "The bread is fresh", "The apple is red"], audio="Le fromage est bon"),
                                bank("I drink milk", ["Je", "bois", "du", "lait"], ["lait", "mange", "du", "bois", "Je"], audio="Je bois du lait"),
                                blank("____, s'il vous plaît.", "L'addition", ["L'addition", "Le chat", "Le train", "Bonjour"], audio="L'addition, s'il vous plaît.", hint="Ask for the bill at the end of a meal"),
                                match(
                                    {"Une pomme": "An apple", "Du lait": "Some milk", "Le fromage": "The cheese", "L'addition": "The bill"},
                                    ["The cheese", "The bill", "An apple", "Some milk"],
                                ),
                                type_answer("I eat an apple", ["Je mange une pomme"], hint="Use 'mange' and feminine 'une pomme'"),
                            ],
                        },
                    ],
                },
                {
                    "title": "Mealtime",
                    "description": "Talk about breakfast, tastes, and meals.",
                    "icon_name": "utensils",
                    "lessons": [
                        {
                            "title": "Breakfast & Lunch",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Le petit déjeuner", "Breakfast", ["Dinner", "Breakfast", "Lunch", "Dessert"], audio="Le petit déjeuner"),
                                bank("I love chocolate", ["J'aime", "le", "chocolat"], ["chocolat", "la", "J'aime", "le", "eau"], audio="J'aime le chocolat"),
                                blank("Je bois un jus ____.", "d'orange", ["d'orange", "fromage", "pain", "garçon"], audio="Je bois un jus d'orange."),
                                match(
                                    {"Le chocolat": "Chocolate", "Le jus": "Juice", "Un sandwich": "A sandwich", "Ensemble": "Together"},
                                    ["Together", "Juice", "A sandwich", "Chocolate"],
                                ),
                                type_answer("Orange juice", ["Jus d'orange", "Le jus d'orange", "Un jus d'orange"], hint="jus + d'orange"),
                            ],
                        },
                        {
                            "title": "Preferences",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("C'est délicieux", "It is delicious", ["It is expensive", "It is delicious", "It is late", "It is cold"], audio="C'est délicieux"),
                                bank("A cup of coffee", ["Une", "tasse", "de", "café"], ["café", "de", "tasse", "Une", "un"], audio="Une tasse de café"),
                                blank("Tu veux du ____ ?", "sucre", ["sucre", "chien", "métro", "gare"], audio="Tu veux du sucre ?", hint="Sweetener for coffee"),
                                match(
                                    {"Délicieux": "Delicious", "Le sucre": "Sugar", "Une tasse": "A cup", "Bon appétit": "Enjoy your meal"},
                                    ["Enjoy your meal", "A cup", "Delicious", "Sugar"],
                                ),
                                type_answer("It is delicious", ["C'est délicieux", "C'est delicieux"], hint="Starts with C'est"),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 3: City & Travel",
            "description": "Ask for directions, buy tickets, and count in French.",
            "color_hex": "#1CB0F6",
            "skills": [
                {
                    "title": "Around Town",
                    "description": "Find the train station, metro, and street directions.",
                    "icon_name": "compass",
                    "lessons": [
                        {
                            "title": "Places & Directions",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("La gare", "The train station", ["The airport", "The train station", "The museum", "The café"], audio="La gare"),
                                bank("Where is the subway?", ["Où", "est", "le", "métro", "?"], ["métro", "est", "la", "Où", "le", "?"], audio="Où est le métro ?"),
                                blank("Tournez à ____.", "gauche", ["gauche", "café", "pomme", "merci"], audio="Tournez à gauche.", hint="Opposite of right"),
                                match(
                                    {"La gare": "Train station", "L'hôtel": "Hotel", "À gauche": "To the left", "À droite": "To the right"},
                                    ["To the right", "Train station", "To the left", "Hotel"],
                                ),
                                type_answer("Where is the hotel?", ["Où est l'hôtel ?", "Ou est l'hotel", "Où est l'hôtel"], hint="Start with 'Où est'"),
                            ],
                        },
                        {
                            "title": "Getting Around",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Tout droit", "Straight ahead", ["Turn left", "Straight ahead", "Near here", "Train ticket"], audio="Tout droit"),
                                bank("A ticket, please", ["Un", "billet,", "s'il", "vous", "plaît"], ["plaît", "Un", "vous", "billet,", "s'il", "gare"], audio="Un billet, s'il vous plaît"),
                                blank("Le musée est ____.", "ici", ["ici", "droite", "fromage", "suis"], audio="Le musée est ici.", hint="Means 'here'"),
                                match(
                                    {"Un billet": "A ticket", "La rue": "The street", "Le musée": "The museum", "Tout droit": "Straight ahead"},
                                    ["Straight ahead", "The street", "A ticket", "The museum"],
                                ),
                                type_answer("The museum is here", ["Le musée est ici", "Le musee est ici"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Numbers & Time",
                    "description": "Count smoothly and talk about today and tomorrow.",
                    "icon_name": "hash",
                    "lessons": [
                        {
                            "title": "Counting 1 to 5",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Trois", "Three", ["Two", "Three", "Four", "Five"], audio="Trois"),
                                bank("One, two, three", ["Un,", "deux,", "trois"], ["trois", "cinq", "Un,", "deux,"], audio="Un, deux, trois"),
                                blank("____ heure est-il ?", "Quelle", ["Quelle", "Quel", "Où", "Oui"], audio="Quelle heure est-il ?", hint="Feminine question word for 'what'"),
                                match(
                                    {"Un": "One", "Deux": "Two", "Quatre": "Four", "Cinq": "Five"},
                                    ["Five", "One", "Four", "Two"],
                                ),
                                type_answer("Today", ["Aujourd'hui", "Aujourdhui"]),
                            ],
                        },
                        {
                            "title": "Days & Plans",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("À bientôt", "See you soon", ["Good night", "See you soon", "Good morning", "Excuse me"], audio="À bientôt"),
                                bank("Have a good trip", ["Bon", "voyage"], ["nuit", "Bon", "voyage", "matin"], audio="Bon voyage"),
                                blank("Je pars ____.", "demain", ["demain", "chien", "café", "droite"], audio="Je pars demain.", hint="Means 'tomorrow'"),
                                match(
                                    {"Demain": "Tomorrow", "Maintenant": "Now", "Ce matin": "This morning", "À bientôt": "See you soon"},
                                    ["See you soon", "Tomorrow", "Now", "This morning"],
                                ),
                                type_answer("See you soon", ["À bientôt", "A bientot"]),
                            ],
                        },
                    ],
                },
            ],
        },
    ],
}
