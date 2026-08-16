import "dotenv/config";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getVocabulary } from "../bahsa-referensi/src/lib/data";
import { ENGLISH_VOCABULARY } from "./seed-data/english";
import { ACHIEVEMENTS } from "../src/lib/achievements";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.language.upsert({
    where: { id: "ja" },
    update: {},
    create: { id: "ja", name: "Jepang", levelSystem: "JLPT", locale: "ja-JP" },
  });
  await prisma.language.upsert({
    where: { id: "en" },
    update: {},
    create: { id: "en", name: "Inggris", levelSystem: "CEFR", locale: "en-US" },
  });

  const cards = getVocabulary();
  for (const card of cards) {
    await prisma.vocabCard.upsert({
      where: { id: card.id },
      update: {},
      create: {
        id: card.id,
        languageId: "ja",
        type: card.type,
        word: card.word,
        reading: card.reading,
        meaning: card.meaning,
        meaningId: card.meaningId,
        level: card.jlpt,
        examples: card.examples as unknown as Prisma.InputJsonValue,
        audioText: card.audioText,
        tags: card.tags,
        radical: card.radical,
        strokeCount: card.strokeCount,
        onyomi: card.onyomi,
        kunyomi: card.kunyomi,
      },
    });
  }

  console.log(`Seeded ${cards.length} kartu kosakata Jepang.`);

  for (const card of ENGLISH_VOCABULARY) {
    await prisma.vocabCard.upsert({
      where: { id: card.id },
      update: {},
      create: {
        id: card.id,
        languageId: "en",
        word: card.word,
        reading: card.reading,
        meaning: card.meaning,
        meaningId: card.meaningId,
        level: card.level,
        examples: card.examples as unknown as Prisma.InputJsonValue,
        audioText: card.audioText,
        tags: card.tags,
      },
    });
  }

  console.log(`Seeded ${ENGLISH_VOCABULARY.length} kartu kosakata Inggris.`);

  for (const achievement of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { id: achievement.id },
      update: {},
      create: {
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        xpReward: achievement.xpReward,
        condition: achievement.condition,
      },
    });
  }

  console.log(`Seeded ${ACHIEVEMENTS.length} achievement.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
