import { shuffle } from "./shuffle";

interface QuizCardLike {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
  audioText: string | null;
}

export interface MultipleChoiceQuestion {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
  audioText: string;
  options: string[];
}

export function buildMultipleChoiceQuestions(
  cards: QuizCardLike[],
  count = 8,
  optionCount = 4,
): MultipleChoiceQuestion[] {
  return shuffle(cards)
    .slice(0, count)
    .map((card) => {
      const distractors = shuffle(cards.filter((c) => c.id !== card.id && c.meaning !== card.meaning))
        .slice(0, optionCount - 1)
        .map((c) => c.meaning);
      return {
        id: card.id,
        word: card.word,
        reading: card.reading,
        meaning: card.meaning,
        meaningId: card.meaningId,
        audioText: card.audioText ?? card.word,
        options: shuffle([...distractors, card.meaning]),
      };
    });
}
