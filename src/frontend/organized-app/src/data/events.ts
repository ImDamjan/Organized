export type EventType = {
  id: number;
  title: string;
  date: string;
  description: string;
};

export const dummyEvents: EventType[] = [
  {
    id: 1,
    title: "Koncert",
    date: "2025-06-25",
    description: "Koncert u Beogradu u okviru letnje turneje.",
  },
  {
    id: 2,
    title: "Sajam knjiga",
    date: "2025-07-01",
    description: "Veliki međunarodni sajam knjiga u Novom Sadu.",
  },
  {
    id: 3,
    title: "Tech konferencija",
    date: "2025-08-15",
    description: "IT događaj sa predavanjima iz oblasti programiranja.",
  },
  {
    id: 4,
    title: "Arsenal Fest",
    date: "2025-06-28",
    description:
      "Muzički festival u Kragujevcu, ispunjen nastupima mnogih stranih i domaćih izvođača.",
  },
  {
    id: 5,
    title: "Cyber security konferencija",
    date: "2025-09-10",
    description:
      "Sajber konferencija okuplja stručnjake iz industrije radi razmene znanja, najnovijih trendova i praksi u zaštiti digitalnih sistema i podataka.",
  },
];
