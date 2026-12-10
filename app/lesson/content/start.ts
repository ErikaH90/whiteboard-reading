import type { ClickTask, Interest, ReadingText } from "../types";

// ============================================================================
// Kroken: det allra första eleven gör. En kort text om elevens intresse med
// något oväntat i, och en uppgift som går att klara på en halv minut. Eleven
// lyckas med något innan Edda förklarar någonting.
//
// Sakuppgifterna är kontrollerade: Usain Bolts världsrekord på 100 meter
// (9,58 sekunder, Berlin 2009), Minecraft (Markus Persson, första versionen
// 2009, över 300 miljoner sålda exemplar), bläckfiskens tre hjärtan och
// Spotify (grundat i Stockholm 2006 av Daniel Ek och Martin Lorentzon, öppnat
// för lyssnare 2008, över 700 miljoner användare).
// ============================================================================

function hookTask(claimBoard: string, claimSay: string, proof: string, miss: string, right: string): ClickTask {
  return {
    kind: "click",
    category: "pa_raderna",
    prompt: `Edda säger: ${claimBoard} Klicka på meningen som visar att hon har fel.`,
    say: `Jag säger: ${claimSay} Stämmer det? Klicka på meningen som visar att jag har fel.`,
    need: 1,
    items: [{ phrase: proof, kind: "Beviset" }],
    miss,
    done: {
      board: "Där fick du mig!",
      say: `Där fick du mig. ${right} Du läste noga och kollade mot texten, och det är precis vad en bra läsare gör.`,
    },
  };
}

export const HOOKS: Record<Interest, { text: ReadingText; task: ClickTask }> = {
  sport: {
    text: {
      title: "Snabbare än trafiken",
      source: "Visste du?",
      image: { src: "/texter/lopbana.jpg", alt: "Numrerade banor på en röd löparbana.", caption: "Hundra meter. Rekordet är 9,58 sekunder." },
      paragraphs: [
        "År 2009 sprang Usain Bolt 100 meter på 9,58 sekunder. Ingen har sprungit fortare sedan dess.",
        "Som snabbast höll han över 40 kilometer i timmen. Det är fortare än bilar får köra utanför många skolor.",
      ],
    },
    task: hookTask(
      "Rekordet slogs förra året.",
      "rekordet slogs förra året.",
      "Ingen har sprungit fortare sedan dess",
      "Den meningen säger inte emot mig. Leta efter något om vad som har hänt efter 2009.",
      "Rekordet står kvar sedan 2009.",
    ),
  },
  gaming: {
    text: {
      title: "Världens mest sålda spel började som en hobby",
      source: "Visste du?",
      image: { src: "/intressen/gaming.jpg", alt: "Två händer som håller en handkontroll.", caption: "Över 300 miljoner sålda exemplar." },
      paragraphs: [
        "Världens mest sålda spel kommer från Sverige. Minecraft började som ett hobbyprojekt som svensken Markus Persson byggde på fritiden 2009.",
        "I dag har spelet sålts i över 300 miljoner exemplar.",
      ],
    },
    task: hookTask(
      "Minecraft gjordes från början av ett stort företag.",
      "Minecraft gjordes från början av ett stort företag.",
      "hobbyprojekt",
      "Den meningen säger inte emot mig. Leta efter hur spelet började.",
      "Det började som en enda persons hobbyprojekt.",
    ),
  },
  natur: {
    text: {
      title: "Djuret med tre hjärtan",
      source: "Visste du?",
      image: { src: "/texter/blackfisk.jpg", alt: "En stor bläckfisk på havsbotten.", caption: "Tre hjärtan och blått blod." },
      paragraphs: [
        "Bläckfisken har tre hjärtan och blått blod. Två av hjärtana pumpar blod till gälarna, och det tredje till resten av kroppen.",
        "När bläckfisken simmar stannar det tredje hjärtat. Därför kryper den hellre än den simmar.",
      ],
    },
    task: hookTask(
      "Bläckfisken simmar helst.",
      "bläckfisken simmar helst.",
      "kryper den hellre",
      "Den meningen säger inte emot mig. Leta efter hur bläckfisken helst tar sig fram.",
      "Bläckfisken kryper hellre, eftersom ett hjärta stannar när den simmar.",
    ),
  },
  musik: {
    text: {
      title: "Musiken i mobilen kommer från Stockholm",
      source: "Visste du?",
      image: { src: "/texter/horlurar.jpg", alt: "Ett par hörlurar bredvid en mobil.", caption: "Över 700 miljoner användare." },
      paragraphs: [
        "En av världens största musiktjänster kommer från Sverige. Spotify grundades i Stockholm 2006 av Daniel Ek och Martin Lorentzon.",
        "Två år senare öppnade tjänsten för lyssnare. I dag har den över 700 miljoner användare.",
      ],
    },
    task: hookTask(
      "Spotify startade i USA.",
      "Spotify startade i USA.",
      "grundades i Stockholm",
      "Den meningen säger inte emot mig. Leta efter var tjänsten startade.",
      "Spotify grundades i Stockholm.",
    ),
  },
};

/** Det Edda säger när läskartan visas första gången, direkt efter kroken. */
export const MAP_INTRO =
  "Det där var din första bit på läskartan. Kartan har fem delar: se vad en text vill, hitta på raderna, läsa mellan raderna, sammanfatta och resonera. Varje kapitel tränar en del, och du ser själv hur den fylls. När kartan är grön klarar du en lång text helt på egen hand. Jag är din tränare. Jag ger dig inte svaren, men jag finns här när du vill ha hjälp.";

/** Den korta raden som står på läskartan första gången. */
export const MAP_INTRO_SHORT = "Varje del på kartan är ett kapitel. Du har redan börjat fylla den.";
