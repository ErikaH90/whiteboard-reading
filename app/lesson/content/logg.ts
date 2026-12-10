import type { ReflectTask } from "../types";

// ============================================================================
// Läsloggen: fyra korta frågor om hur eleven själv läser, sist i lektionen.
// Eleven svarar med ett klick per fråga. Inget svar är fel, och Edda svarar
// med ett råd som knyter an till strategierna i kapitlen.
// ============================================================================

export const READING_LOG: ReflectTask = {
  kind: "reflect",
  prompt: "Fyra korta frågor om hur du läser. Inget svar är fel.",
  say: "Innan du ser din läsprofil har jag fyra korta frågor om hur du själv läser. Inget svar är fel. Jag vill veta hur du gör, så att du själv får syn på det.",
  questions: [
    {
      id: "fastnar",
      ask: "Vad gör du när du fastnar i en text?",
      options: [
        { text: "Jag läser om stycket", reply: "Det gör vana läsare också. Läs om långsamt och fråga dig vad stycket vill säga." },
        { text: "Jag läser vidare och ser om det klarnar", reply: "Det fungerar ofta. Klarnar det inte efter ett stycke, gå tillbaka och läs om." },
        { text: "Jag tittar på rubriker och bilder", reply: "Bra. Rubriker och bilder visar vad texten handlar om, och det hjälper dig in igen." },
        { text: "Jag hoppar över det", reply: "Då kan du missa något viktigt. Prova att läsa om stycket en gång först." },
      ],
    },
    {
      id: "ord",
      ask: "Vad gör du när du inte förstår ett ord?",
      options: [
        { text: "Jag läser meningen runt ordet", reply: "Precis så redde du ut ord i kapitlen. Texten runt ordet hjälper nästan alltid." },
        { text: "Jag frågar någon eller slår upp det", reply: "Det går bra när det finns någon att fråga. På provet har du bara texten, så titta runt ordet först." },
        { text: "Jag gissar och läser vidare", reply: "En gissning är en bra början. Kolla den mot resten av meningen, så vet du om den håller." },
        { text: "Jag hoppar över ordet", reply: "Ibland går det, men inte om ordet bär meningen. Prova att läsa meningen runt ordet." },
      ],
    },
    {
      id: "strategi",
      ask: "Vilken strategi använder du mest?",
      options: [
        { text: "Jag förutspår vad texten handlar om", reply: "Då har du något att läsa efter redan från början." },
        { text: "Jag ställer frågor till texten", reply: "Den som läser med en fråga vet vad hen letar efter." },
        { text: "Jag gör bilder i huvudet", reply: "Bilderna gör att du minns texten bättre." },
        { text: "Jag letar efter det viktigaste", reply: "Det är grunden i en sammanfattning, och det har du nytta av i alla ämnen." },
      ],
    },
    {
      id: "onskar",
      ask: "Vad önskar du var lättare med läsning?",
      options: [
        { text: "Att orka läsa långa texter", reply: "Det går att träna upp. Texterna här har blivit längre, och du har klarat dem. Stanna efter varje stycke och fråga dig vad du just läste." },
        { text: "Att förstå svåra ord", reply: "Det blir lättare för varje text du läser. Titta runt ordet först, och fråga sedan." },
        { text: "Att förstå det som står mellan raderna", reply: "Leta efter ledtrådar, och fråga dig varför skribenten har tagit med dem." },
        { text: "Att minnas det jag har läst", reply: "Nyckelord och en bild i huvudet hjälper. Säg stycket med en mening innan du läser vidare." },
      ],
    },
  ],
  done: {
    board: "Tack. Nu vet du lite mer om hur du läser.",
    say: "Det du har svarat säger något om hur du läser, och det är du som bestämmer vad du vill prova nästa gång. Nu tittar vi på din läsprofil.",
  },
};
