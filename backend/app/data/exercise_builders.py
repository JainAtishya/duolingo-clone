"""Factory helpers enforcing consistent JSON payload/answer shapes across all 5 exercise types."""

from typing import Any


def _choice_exercise(
    exercise_type: str,
    instruction: str,
    prompt: str,
    correct: str,
    choices: list[str],
    audio: str | None = None,
    hint: str | None = None,
) -> dict[str, Any]:
    return {
        "exercise_type": exercise_type,
        "instruction": instruction,
        "prompt": prompt,
        "audio_text": audio,
        "hint": hint,
        "payload_json": {"choices": choices},
        "answer_json": {"correct": correct},
    }


def mcq(
    prompt: str,
    correct: str,
    choices: list[str],
    audio: str | None = None,
    hint: str | None = None,
) -> dict[str, Any]:
    return _choice_exercise(
        "multiple_choice",
        "Select the correct translation",
        prompt,
        correct,
        choices,
        audio=audio,
        hint=hint,
    )


def blank(
    prompt: str,
    correct: str,
    choices: list[str],
    audio: str | None = None,
    hint: str | None = None,
) -> dict[str, Any]:
    return _choice_exercise(
        "fill_blank",
        "Fill in the blank",
        prompt,
        correct,
        choices,
        audio=audio,
        hint=hint,
    )


def bank(
    prompt: str,
    correct_words: list[str],
    word_bank: list[str],
    audio: str | None = None,
    hint: str | None = None,
) -> dict[str, Any]:
    return {
        "exercise_type": "word_bank",
        "instruction": "Tap the words to translate",
        "prompt": prompt,
        "audio_text": audio,
        "hint": hint,
        "payload_json": {"words": word_bank},
        "answer_json": {"correct": correct_words},
    }


def match(
    pairs: dict[str, str],
    right_order: list[str],
    prompt: str = "Tap matching pairs",
) -> dict[str, Any]:
    return {
        "exercise_type": "match_pairs",
        "instruction": "Match each word with its meaning",
        "prompt": prompt,
        "audio_text": None,
        "hint": None,
        "payload_json": {
            "left_items": list(pairs.keys()),
            "right_items": right_order,
        },
        "answer_json": {"pairs": pairs},
    }


def type_answer(
    prompt: str,
    accepted: list[str],
    audio: str | None = None,
    hint: str | None = None,
) -> dict[str, Any]:
    return {
        "exercise_type": "type_answer",
        "instruction": "Type the translation",
        "prompt": prompt,
        "audio_text": audio,
        "hint": hint,
        "payload_json": {"placeholder": "Type your answer..."},
        "answer_json": {"accepted": accepted},
    }
