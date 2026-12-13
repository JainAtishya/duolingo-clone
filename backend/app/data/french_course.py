"""Seed curriculum data for the primary French course (6 units, 16 skills, 32 lessons, 160 exercises)."""

from typing import Any

from app.data.exercise_builders import bank, blank, match, mcq, type_answer

FRENCH_COURSE: dict[str, Any] = {
    "slug": "french",
    "title": "French",
    "language_code": "fr-FR",
    "flag_emoji": "🇫🇷",
    "description": "Learn everyday French from greetings to Paris cafés, transit, and daily life.",
    "units": [
        {
            "title": "Unit 1: Foundations & Greetings",
            "description": "Say hello, introduce yourself, and count to ten.",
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
                {
                    "title": "Polite Phrases",
                    "description": "Introduce yourself and respond warmly in conversation.",
                    "icon_name": "sparkles",
                    "lessons": [
                        {
                            "title": "Nice to Meet You",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Enchanté", "Nice to meet you", ["Good evening", "Nice to meet you", "See you later", "Excuse me"], audio="Enchanté"),
                                bank("My name is Marie", ["Je", "m'appelle", "Marie"], ["Marie", "Je", "suis", "m'appelle", "tu"], audio="Je m'appelle Marie"),
                                blank("____ soir, monsieur.", "Bon", ["Bon", "Bonne", "Merci", "Oui"], audio="Bon soir, monsieur.", hint="Used for evening greeting"),
                                match(
                                    {"Enchanté": "Nice to meet you", "Bonsoir": "Good evening", "Monsieur": "Sir", "Madame": "Madam"},
                                    ["Madam", "Good evening", "Nice to meet you", "Sir"],
                                ),
                                type_answer("Good evening", ["Bonsoir"], hint="Starts with 'Bon'"),
                            ],
                        },
                        {
                            "title": "Yes, No & Sorry",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Désolé", "Sorry", ["Happy", "Sorry", "Ready", "Welcome"], audio="Désolé"),
                                bank("Excuse me, please", ["Excusez-moi,", "s'il", "vous", "plaît"], ["s'il", "Excusez-moi,", "plaît", "vous", "merci"], audio="Excusez-moi, s'il vous plaît"),
                                blank("Oui, ____ comprend.", "je", ["je", "tu", "elle", "nous"], audio="Oui, je comprend."),
                                match(
                                    {"Désolé": "Sorry", "D'accord": "Okay", "Bien sûr": "Of course", "Peut-être": "Maybe"},
                                    ["Maybe", "Okay", "Sorry", "Of course"],
                                ),
                                type_answer("Okay", ["D'accord", "D accord"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Numbers 1 to 10",
                    "description": "Count everyday items smoothly from one to ten.",
                    "icon_name": "hash",
                    "lessons": [
                        {
                            "title": "Counting 1 to 5",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Trois", "Three", ["Two", "Three", "Four", "Five"], audio="Trois"),
                                bank("One, two, three", ["Un,", "deux,", "trois"], ["trois", "cinq", "Un,", "deux,"], audio="Un, deux, trois"),
                                blank("J'ai ____ chats.", "quatre", ["quatre", "chat", "bonjour", "pain"], audio="J'ai quatre chats."),
                                match(
                                    {"Un": "One", "Deux": "Two", "Quatre": "Four", "Cinq": "Five"},
                                    ["Five", "One", "Four", "Two"],
                                ),
                                type_answer("Five", ["Cinq"], hint="Starts with C"),
                            ],
                        },
                        {
                            "title": "Counting 6 to 10",
                            "xp_reward": 15,
                            "exercises": [
                                mcq("Dix", "Ten", ["Six", "Eight", "Nine", "Ten"], audio="Dix"),
                                bank("Seven, eight, nine", ["Sept,", "huit,", "neuf"], ["neuf", "Sept,", "dix", "huit,"], audio="Sept, huit, neuf"),
                                blank("Il a ____ livres.", "six", ["six", "oui", "eau", "sucre"], audio="Il a six livres."),
                                match(
                                    {"Six": "Six", "Sept": "Seven", "Huit": "Eight", "Neuf": "Nine"},
                                    ["Eight", "Six", "Nine", "Seven"],
                                ),
                                type_answer("Ten", ["Dix"]),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 2: Food & Café",
            "description": "Order drinks, pastries, and fresh market food.",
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
                {
                    "title": "At the Market",
                    "description": "Buy fresh fruit, bread, and ask prices.",
                    "icon_name": "shopping",
                    "lessons": [
                        {
                            "title": "Fruits & Bakery",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Une baguette", "A baguette", ["A strawberry", "A baguette", "A banana", "A lemon"], audio="Une baguette"),
                                bank("I buy two bananas", ["J'achète", "deux", "bananes"], ["bananes", "deux", "J'achète", "pommes"], audio="J'achète deux bananes"),
                                blank("Les fraises sont ____.", "rouges", ["rouges", "bleus", "froids", "tard"], audio="Les fraises sont rouges."),
                                match(
                                    {"La banane": "The banana", "La fraise": "The strawberry", "La boulangerie": "The bakery", "Le marché": "The market"},
                                    ["The market", "The bakery", "The banana", "The strawberry"],
                                ),
                                type_answer("The market", ["Le marché", "Le marche"]),
                            ],
                        },
                        {
                            "title": "Asking Prices",
                            "xp_reward": 20,
                            "exercises": [
                                mcq("Combien ?", "How much?", ["Where?", "When?", "How much?", "Who?"], audio="Combien ?"),
                                bank("It costs five euros", ["Ça", "coûte", "cinq", "euros"], ["euros", "cinq", "Ça", "coûte", "dix"], audio="Ça coûte cinq euros"),
                                blank("C'est ____ cher.", "trop", ["trop", "eau", "pain", "avec"], audio="C'est trop cher.", hint="Means 'too'"),
                                match(
                                    {"Combien": "How much", "Cher": "Expensive", "Gratuit": "Free", "L'argent": "Money"},
                                    ["Money", "Free", "How much", "Expensive"],
                                ),
                                type_answer("How much?", ["Combien ?", "Combien"]),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 3: City & Travel",
            "description": "Navigate streets, ride trains, and tell time.",
            "color_hex": "#00CD9C",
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
                    "title": "Transit & Tickets",
                    "description": "Catch trains, buses, and flights across France.",
                    "icon_name": "train",
                    "lessons": [
                        {
                            "title": "Train & Metro",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Le train part", "The train leaves", ["The bus stops", "The train leaves", "The hotel opens", "The café closes"], audio="Le train part"),
                                bank("I take the bus", ["Je", "prends", "le", "bus"], ["bus", "Je", "le", "prends", "gare"], audio="Je prends le bus"),
                                blank("Le quai numéro ____.", "deux", ["deux", "table", "fraise", "rouge"], audio="Le quai numéro deux."),
                                match(
                                    {"Le quai": "The platform", "Le bus": "The bus", "Le départ": "Departure", "L'arrivée": "Arrival"},
                                    ["Arrival", "Departure", "The bus", "The platform"],
                                ),
                                type_answer("The bus", ["Le bus"]),
                            ],
                        },
                        {
                            "title": "Airport & Luggage",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Une valise", "A suitcase", ["A passport", "A suitcase", "A window", "A seat"], audio="Une valise"),
                                bank("Here is my passport", ["Voici", "mon", "passeport"], ["mon", "Voici", "passeport", "ma"], audio="Voici mon passeport"),
                                blank("L'avion arrive à ____.", "Paris", ["Paris", "gauche", "sucre", "cinq"], audio="L'avion arrive à Paris."),
                                match(
                                    {"L'avion": "The airplane", "L'aéroport": "The airport", "Le passeport": "The passport", "La valise": "The suitcase"},
                                    ["The suitcase", "The airplane", "The passport", "The airport"],
                                ),
                                type_answer("My passport", ["Mon passeport"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Time & Plans",
                    "description": "Tell the hour and talk about today and tomorrow.",
                    "icon_name": "clock",
                    "lessons": [
                        {
                            "title": "Telling Time",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Quelle heure est-il ?", "What time is it?", ["Where are you?", "What time is it?", "How much is it?", "Who is there?"], audio="Quelle heure est-il ?"),
                                bank("It is three o'clock", ["Il", "est", "trois", "heures"], ["heures", "Il", "trois", "est", "dix"], audio="Il est trois heures"),
                                blank("Le film commence à ____.", "midi", ["midi", "rouge", "pain", "suis"], audio="Le film commence à midi."),
                                match(
                                    {"Aujourd'hui": "Today", "Midi": "Noon", "Minuit": "Midnight", "Tôt": "Early"},
                                    ["Early", "Noon", "Today", "Midnight"],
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
        {
            "title": "Unit 4: Hobbies & Daily Life",
            "description": "Talk about daily routines, work, and weekend hobbies.",
            "color_hex": "#1CB0F6",
            "skills": [
                {
                    "title": "Daily Routine",
                    "description": "Describe your mornings, study, and workday.",
                    "icon_name": "sun",
                    "lessons": [
                        {
                            "title": "Morning & Work",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Je travaille", "I work", ["I sleep", "I work", "I read", "I run"], audio="Je travaille"),
                                bank("I read a book", ["Je", "lis", "un", "livre"], ["livre", "lis", "Je", "un", "thé"], audio="Je lis un livre"),
                                blank("Elle va au ____.", "bureau", ["bureau", "chat", "fraise", "bleu"], audio="Elle va au bureau."),
                                match(
                                    {"Travailler": "To work", "Lire": "To read", "Le livre": "The book", "Le bureau": "The office"},
                                    ["The office", "To work", "The book", "To read"],
                                ),
                                type_answer("A book", ["Un livre"]),
                            ],
                        },
                        {
                            "title": "Evenings at Home",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Je regarde un film", "I watch a movie", ["I cook dinner", "I watch a movie", "I buy bread", "I ride a bike"], audio="Je regarde un film"),
                                bank("We eat dinner together", ["Nous", "dînons", "ensemble"], ["ensemble", "Nous", "dînons", "avec"], audio="Nous dînons ensemble"),
                                blank("Il dort ____ la nuit.", "pendant", ["pendant", "demain", "bleu", "six"], audio="Il dort pendant la nuit."),
                                match(
                                    {"Dormir": "To sleep", "Dîner": "To have dinner", "La nuit": "The night", "Le film": "The movie"},
                                    ["The movie", "The night", "To sleep", "To have dinner"],
                                ),
                                type_answer("Good night", ["Bonne nuit"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Free Time",
                    "description": "Share music, sports, and favorite weekend hobbies.",
                    "icon_name": "music",
                    "lessons": [
                        {
                            "title": "Music & Sports",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("La musique", "Music", ["Dance", "Music", "Sport", "Cinema"], audio="La musique"),
                                bank("I play soccer", ["Je", "joue", "au", "football"], ["football", "au", "joue", "Je", "dans"], audio="Je joue au football"),
                                blank("Tu aimes la ____ ?", "musique", ["musique", "gare", "valise", "droite"], audio="Tu aimes la musique ?"),
                                match(
                                    {"Écouter": "To listen", "Jouer": "To play", "Nager": "To swim", "Danser": "To dance"},
                                    ["To dance", "To listen", "To swim", "To play"],
                                ),
                                type_answer("Music", ["La musique", "Musique"]),
                            ],
                        },
                        {
                            "title": "Weekend Trips",
                            "xp_reward": 25,
                            "exercises": [
                                mcq("Le parc", "The park", ["The mountain", "The park", "The beach", "The bridge"], audio="Le parc"),
                                bank("Let's go to the beach", ["Allons", "à", "la", "plage"], ["plage", "la", "à", "Allons", "mer"], audio="Allons à la plage"),
                                blank("Nous marchons dans le ____.", "jardin", ["jardin", "livre", "sucre", "café"], audio="Nous marchons dans le jardin."),
                                match(
                                    {"La plage": "The beach", "Le jardin": "The garden", "La montagne": "The mountain", "Voyager": "To travel"},
                                    ["To travel", "The mountain", "The beach", "The garden"],
                                ),
                                type_answer("The garden", ["Le jardin"]),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 5: Family & Home",
            "description": "Describe your family members and rooms at home.",
            "color_hex": "#FF9600",
            "skills": [
                {
                    "title": "My Family",
                    "description": "Talk about parents, siblings, and family.",
                    "icon_name": "users",
                    "lessons": [
                        {
                            "title": "Parents & Siblings",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Ma sœur", "My sister", ["My mother", "My brother", "My sister", "My cousin"], audio="Ma sœur"),
                                bank("Here is my father", ["Voici", "mon", "père"], ["père", "Voici", "mon", "mère"], audio="Voici mon père"),
                                blank("Mon ____ habite à Lyon.", "frère", ["frère", "sœur", "eau", "table"], audio="Mon frère habite à Lyon."),
                                match(
                                    {"Le père": "The father", "La mère": "The mother", "Le frère": "The brother", "La sœur": "The sister"},
                                    ["The sister", "The father", "The brother", "The mother"],
                                ),
                                type_answer("My mother", ["Ma mère", "Ma mere"]),
                            ],
                        },
                        {
                            "title": "Family Visits",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Mes amis", "My friends", ["My neighbors", "My friends", "My parents", "My pets"], audio="Mes amis"),
                                bank("We love our family", ["Nous", "aimons", "notre", "famille"], ["famille", "notre", "Nous", "aimons", "mon"], audio="Nous aimons notre famille"),
                                blank("Elle rend visite à sa ____.", "grand-mère", ["grand-mère", "valise", "plage", "musique"], audio="Elle rend visite à sa grand-mère."),
                                match(
                                    {"La famille": "Family", "L'ami": "Friend", "L'enfant": "Child", "Ensemble": "Together"},
                                    ["Together", "Child", "Family", "Friend"],
                                ),
                                type_answer("My family", ["Ma famille"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Around the House",
                    "description": "Name rooms, doors, tables, and kitchen essentials.",
                    "icon_name": "home",
                    "lessons": [
                        {
                            "title": "Rooms & Furniture",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("La cuisine", "The kitchen", ["The bedroom", "The kitchen", "The garden", "The door"], audio="La cuisine"),
                                bank("The house is big", ["La", "maison", "est", "grande"], ["grande", "maison", "La", "est", "petit"], audio="La maison est grande"),
                                blank("Ouvre la ____, s'il te plaît.", "fenêtre", ["fenêtre", "valise", "plage", "musique"], audio="Ouvre la fenêtre, s'il te plaît."),
                                match(
                                    {"La maison": "The house", "La chambre": "The bedroom", "La table": "The table", "La porte": "The door"},
                                    ["The door", "The house", "The table", "The bedroom"],
                                ),
                                type_answer("The house", ["La maison"]),
                            ],
                        },
                        {
                            "title": "Cooking Together",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Je prépare le dîner", "I prepare dinner", ["I set the table", "I prepare dinner", "I open the door", "I clean the room"], audio="Je prépare le dîner"),
                                bank("A glass of water", ["Un", "verre", "d'eau"], ["d'eau", "verre", "Un", "tasse"], audio="Un verre d'eau"),
                                blank("Mets les assiettes sur la ____.", "table", ["table", "gare", "plage", "nuit"], audio="Mets les assiettes sur la table."),
                                match(
                                    {"Cuisiner": "To cook", "Le verre": "The glass", "La chaise": "The chair", "Propre": "Clean"},
                                    ["Clean", "To cook", "The chair", "The glass"],
                                ),
                                type_answer("The kitchen", ["La cuisine"]),
                            ],
                        },
                    ],
                },
            ],
        },
        {
            "title": "Unit 6: Colors & Weather",
            "description": "Describe clothes, bright colors, and the seasons.",
            "color_hex": "#FF5CA8",
            "skills": [
                {
                    "title": "Colors & Clothes",
                    "description": "Identify colors and pack everyday clothing.",
                    "icon_name": "palette",
                    "lessons": [
                        {
                            "title": "Favorite Colors",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Le ciel est bleu", "The sky is blue", ["The grass is green", "The sky is blue", "The sun is yellow", "The flower is red"], audio="Le ciel est bleu"),
                                bank("A green shirt", ["Une", "chemise", "verte"], ["verte", "rouge", "Une", "chemise", "un"], audio="Une chemise verte"),
                                blank("Cette fleur est ____.", "jaune", ["jaune", "demain", "gare", "sucre"], audio="Cette fleur est jaune."),
                                match(
                                    {"Rouge": "Red", "Bleu": "Blue", "Vert": "Green", "Jaune": "Yellow"},
                                    ["Yellow", "Blue", "Red", "Green"],
                                ),
                                type_answer("Red and blue", ["Rouge et bleu"]),
                            ],
                        },
                        {
                            "title": "Packing a Bag",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Un manteau", "A coat", ["A hat", "A coat", "A shoe", "A scarf"], audio="Un manteau"),
                                bank("I wear a hat", ["Je", "porte", "un", "chapeau"], ["chapeau", "porte", "Je", "un", "bleu"], audio="Je porte un chapeau"),
                                blank("Prends tes ____ noires.", "chaussures", ["chaussures", "fraises", "heures", "portes"], audio="Prends tes chaussures noires."),
                                match(
                                    {"Le chapeau": "The hat", "Le manteau": "The coat", "Noir": "Black", "Blanc": "White"},
                                    ["White", "The coat", "Black", "The hat"],
                                ),
                                type_answer("A black hat", ["Un chapeau noir"]),
                            ],
                        },
                    ],
                },
                {
                    "title": "Weather & Seasons",
                    "description": "Talk about sunny days, rain, and seasons.",
                    "icon_name": "cloud",
                    "lessons": [
                        {
                            "title": "Sunny or Rainy",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("Il fait beau", "The weather is nice", ["It is snowing", "The weather is nice", "It is windy", "It is freezing"], audio="Il fait beau"),
                                bank("It is raining today", ["Il", "pleut", "aujourd'hui"], ["aujourd'hui", "soleil", "Il", "pleut"], audio="Il pleut aujourd'hui"),
                                blank("Le ____ brille ce matin.", "soleil", ["soleil", "métro", "billet", "chat"], audio="Le soleil brille ce matin."),
                                match(
                                    {"Le soleil": "The sun", "La pluie": "The rain", "Le vent": "The wind", "Froid": "Cold"},
                                    ["Cold", "The sun", "The wind", "The rain"],
                                ),
                                type_answer("The sun", ["Le soleil"]),
                            ],
                        },
                        {
                            "title": "Four Seasons",
                            "xp_reward": 30,
                            "exercises": [
                                mcq("L'été", "Summer", ["Spring", "Summer", "Autumn", "Winter"], audio="L'été"),
                                bank("In winter it snows", ["En", "hiver,", "il", "neige"], ["neige", "En", "il", "hiver,", "été"], audio="En hiver, il neige"),
                                blank("Au ____, il y a des fleurs.", "printemps", ["printemps", "manteau", "fromage", "train"], audio="Au printemps, il y a des fleurs."),
                                match(
                                    {"Le printemps": "Spring", "L'été": "Summer", "L'automne": "Autumn", "L'hiver": "Winter"},
                                    ["Winter", "Autumn", "Summer", "Spring"],
                                ),
                                type_answer("Summer", ["L'été", "L ete", "L'ete"]),
                            ],
                        },
                    ],
                },
            ],
        },
    ],
}
