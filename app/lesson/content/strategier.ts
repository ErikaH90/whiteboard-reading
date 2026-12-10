import type { ChoiceTask, ClickTask, GistTask, OptionId, QuestionCategory } from "../types";

// Lässtrategierna eleven övar på direkt efter läsningen. Edda visar dem i
// del 2, och här gör eleven dem själv: skapa inre bilder och reda ut svåra ord.

const IDS: OptionId[] = ["A", "B", "C"];

/**
 * Inre bilder: tre bilder beskrivs med ord, och en av dem stämmer med texten.
 * `highlight` är en fras ur meningen som bilden bygger på.
 */
export function picture(
  category: QuestionCategory,
  prompt: string,
  options: [string, string, string],
  right: 0 | 1 | 2,
  highlight: string,
): ChoiceTask {
  return {
    kind: "choice",
    category,
    prompt,
    say: `Gör en bild i huvudet av det du läste. ${prompt}`,
    options: options.map((text, i) => ({ id: IDS[i], text, isCorrect: i === right })),
    correctFeedback:
      "Den bilden stämmer med texten. När du ser det du läser framför dig minns du det bättre, och du märker fortare om något inte stämmer.",
    incorrectFeedback:
      "Den bilden stämmer inte med det som står. Titta på den markerade meningen och gör bilden utifrån den.",
    hint: { text: "Läs meningen en gång till och se den framför dig.", highlight },
  };
}

/**
 * Reda ut ett svårt ord: eleven klickar på en mening som hjälper till och
 * väljer sedan vad ordet betyder. Den första betydelsen är den rätta.
 */
export function clarify(
  category: QuestionCategory,
  word: string,
  clues: string[],
  meanings: [string, string, string],
): ClickTask {
  const prompt = `Ordet ”${word}” kan vara svårt. Klicka på en mening i texten som hjälper dig att förstå det.`;
  return {
    kind: "click",
    category,
    prompt,
    say: `Ibland kommer ett ord man inte kan. Då slår man inte upp det direkt. Först tittar man på texten runt ordet. ${prompt}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: "Ledtråd i texten" })),
    miss: "Den meningen säger inget om ordet. Leta nära stället där ordet står.",
    conclude: meanings.map((text, i) => ({ text, right: i === 0 })),
    concludeAsk: `Vad betyder ”${word}” här?`,
    done: {
      board: `”${word}” betyder ${meanings[0]}.`,
      say: `Ja, ${word} betyder ${meanings[0]}. Du redde ut ordet med hjälp av texten runt det. Så kan du göra när ingen ordlista finns, till exempel på provet.`,
    },
  };
}

/**
 * Stopp mitt i texten: eleven har bara läst början och svarar med ett klick i
 * texten. Sedan läser hen resten. `show` är antalet stycken som syns.
 */
export function stop(
  category: QuestionCategory,
  show: number,
  prompt: string,
  clues: string[],
  miss: string,
  done: string,
): ClickTask {
  return {
    kind: "click",
    category,
    show,
    prompt,
    say: `Stanna här en stund. ${prompt}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: "Din mening" })),
    miss,
    done: { board: "Läs nu resten av texten.", say: `${done} Läs nu resten av texten.` },
  };
}

/**
 * Bedöm: Edda litar för mycket på något som står. Eleven klickar på
 * meningen hon bygger på och väljer varför man ska vara försiktig. Det första
 * skälet är det rätta.
 */
export function review(
  category: QuestionCategory,
  prompt: string,
  clues: string[],
  ask: string,
  reasons: [string, string, string],
): ClickTask {
  return {
    kind: "click",
    category,
    prompt: `Bedöm: ${prompt}`,
    say: `Signalordet är bedöm. Det betyder att du granskar kritiskt: håller det här? En bra läsare tror inte på allt bara för att det står i en text. ${prompt}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: "Meningen att granska" })),
    miss: "Inte den meningen. Leta efter det ställe som påståendet bygger på.",
    conclude: reasons.map((text, i) => ({ text, right: i === 0 })),
    concludeAsk: ask,
    done: {
      board: reasons[0],
      say: `Ja. ${reasons[0]} Så granskar du en text: vem säger det, hur säkert är det, och vad får jag inte veta?`,
    },
  };
}

// Signalorden försvara, motivera och bedöm: tre sätt att ta ställning till en
// text. Bedöm är `review` ovan.

/**
 * Försvara: eleven får ett påstående om texten och klickar på en mening som
 * hen kan försvara det med.
 */
export function defend(category: QuestionCategory, claim: string, clues: string[]): ClickTask {
  const prompt = `Försvara: ${claim} Klicka på en mening i texten som du kan försvara det med.`;
  return {
    kind: "click",
    category,
    prompt,
    say: `Signalordet är försvara. Det betyder att du visar med texten att något stämmer. ${prompt}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: "Ditt stöd i texten" })),
    miss: "Den meningen försvarar inte påståendet. Leta efter en som säger samma sak med textens ord.",
    done: {
      board: "Du försvarade påståendet med texten.",
      say: "Ja, den meningen kan du luta dig mot. När en fråga säger försvara räcker det inte att tycka. Du ska kunna peka på var det står.",
    },
  };
}

/**
 * Motivera: eleven klickar på ett ställe där skribenten har gjort ett val och
 * väljer varför det är skrivet så. Det första skälet är det rätta.
 */
export function motivate(
  category: QuestionCategory,
  find: string,
  clues: string[],
  ask: string,
  reasons: [string, string, string],
): ClickTask {
  const prompt = `Motivera: ${find}`;
  return {
    kind: "click",
    category,
    prompt,
    say: `Signalordet är motivera. Det betyder att du säger varför. Här ska du motivera varför skribenten har skrivit på ett visst sätt. ${find}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: "Skribentens val" })),
    miss: "Inte den meningen. Läs uppgiften en gång till och leta vidare.",
    conclude: reasons.map((text, i) => ({ text, right: i === 0 })),
    concludeAsk: ask,
    done: {
      board: reasons[0],
      say: `Ja. ${reasons[0]} Den som skriver väljer både vad som ska stå och var det ska stå, och det finns alltid ett skäl.`,
    },
  };
}

/**
 * Stycke för stycke (GIST): eleven klickar på nyckelorden i ett stycke i
 * taget. `keywords` är Eddas nyckelord, ett knippe per stycke i grundtexten.
 */
export function gist(keywords: string[][]): GistTask {
  return {
    kind: "gist",
    category: "sammanfatta",
    prompt: "Ta ett stycke i taget och klicka på nyckelorden.",
    say: "Nu tar du texten stycke för stycke. Läs det gula stycket och fundera på vad som är viktigast. Klicka på två eller tre nyckelord. Sedan visar jag vilka jag valde. Nyckelorden säger vad stycket handlar om, och det är dem en sammanfattning byggs av.",
    keywords,
    done: {
      board: "Nyckelord i varje stycke. Nu vet du vad texten handlar om.",
      say: "Nu har du nyckelorden i varje stycke. Med dem ser du vad som är viktigt och vad som bara är exempel. Det har du nytta av när du ska hitta kärnan.",
    },
  };
}

// Fler sorters texter i del 1: krönika och recension breddar sakprosan, och
// början på en novell visar vad sakprosa inte är. Varje text är några få rader.

const GENRES = {
  kronika: {
    say: "Här är en ny sorts sakprosa: en krönika. Det är en personlig text. Skribenten utgår från sig själv och säger vad hen tycker.",
    find: "Klicka på en mening där skribenten själv syns i texten.",
    kind: "Skribenten själv",
    miss: "I den meningen syns inte skribenten själv. Leta efter ordet jag.",
    ask: "Vad skiljer en krönika från en nyhetsartikel?",
    reasons: [
      "Skribenten syns själv i texten och säger vad hen tycker.",
      "Den har fler siffror och källor.",
      "Den får inte ha någon rubrik.",
    ],
  },
  recension: {
    say: "Här är en ny sorts sakprosa: en recension. Den bedömer något, till exempel en film, ett spel eller en skiva.",
    find: "Klicka på en mening där skribenten säger vad som är bra eller dåligt.",
    kind: "Skribentens omdöme",
    miss: "Den meningen berättar bara vad det handlar om. Leta efter vad skribenten tycker.",
    ask: "Vad vill en recension?",
    reasons: [
      "Hjälpa läsaren att avgöra om något är värt tiden eller pengarna.",
      "Berätta en nyhet utan att tycka något.",
      "Få läsaren att kräva en förändring.",
    ],
  },
  berattelse: {
    say: "Den här texten är inte sakprosa. Det är början på en novell, en påhittad berättelse.",
    find: "Klicka på en mening som en reporter aldrig hade kunnat skriva.",
    kind: "Inifrån en person",
    miss: "Det hade en reporter kunnat se utifrån. Leta efter något som bara den som har hittat på berättelsen kan veta.",
    ask: "Vad skiljer berättelsen från sakprosa?",
    reasons: [
      "Den är påhittad, och vi får veta vad någon tänker och känner.",
      "Den handlar om verkliga händelser och har källor.",
      "Den vill att läsaren ska tycka något i en fråga.",
    ],
  },
} as const;

export type Genre = keyof typeof GENRES;

/**
 * En kort text av en ny sort, med en klickuppgift: eleven visar var texttypen
 * märks och väljer sedan vad som utmärker den. Det första skälet är det rätta.
 */
export function genre(type: Genre, clues: string[]): ClickTask {
  const g = GENRES[type];
  return {
    kind: "click",
    category: "texttyp",
    prompt: g.find,
    say: `${g.say} ${g.find}`,
    need: 1,
    items: clues.map((phrase) => ({ phrase, kind: g.kind })),
    miss: g.miss,
    conclude: g.reasons.map((text, i) => ({ text, right: i === 0 })),
    concludeAsk: g.ask,
    done: {
      board: g.reasons[0],
      say: `Ja. ${g.reasons[0]} Nu känner du igen en sort till.`,
    },
  };
}
