export type EventType = {
  id: number
  title: string
  date: string
  description: string
  image: string
  participants: string
  location: string
  category: string
  placeType: string
}

export const dummyEvents: EventType[] = [
  {
    id: 1,
    title: "Koncert",
    date: "2025-06-25",
    description: "Koncert u Beogradu u okviru letnje turneje.",
    image: "/protest2.jpeg",
    participants: "1.243 ljudi prijavljeno",
    location: "Beograd, Srbija",
    category: "Muzika",
    placeType: "Otvoreni prostor"
  },
  {
    id: 2,
    title: "Sajam knjiga",
    date: "2025-07-01",
    description: "Veliki međunarodni sajam knjiga u Novom Sadu.",
    image: "/slika.jpg",
    participants: "879 ljudi prijavljeno",
    location: "Novi Sad, Srbija",
    category: "Kultura",
    placeType: "Zatvoreni prostor"
  },
  {
    id: 3,
    title: "Tech konferencija",
    date: "2025-08-15",
    description: "IT događaj sa predavanjima iz oblasti programiranja.",
    image: "/protest2.jpeg",
    participants: "530 ljudi prijavljeno",
    location: "Niš, Srbija",
    category: "Tehnologija",
    placeType: "Zatvoreni prostor"
  },
  {
    id: 4,
    title: "Arsenal Fest",
    date: "2025-06-28",
    description: "Muzički festival u Kragujevcu sa domaćim i stranim izvođačima.",
    image: "/slika.jpg",
    participants: "2.100 ljudi prijavljeno",
    location: "Kragujevac, Srbija",
    category: "Muzika",
    placeType: "Otvoreni prostor"
  },
  {
    id: 5,
    title: "Cyber Security Konferencija",
    date: "2025-09-10",
    description: "Stručnjaci dele znanje o zaštiti digitalnih sistema.",
    image: "/protest2.jpeg",
    participants: "650 ljudi prijavljeno",
    location: "Subotica, Srbija",
    category: "Bezbednost",
    placeType: "Zatvoreni prostor"
  },
  {
    id: 6,
    title: "Cyber Security Konferencija",
    date: "2025-09-10",
    description: "Stručnjaci dele znanje o zaštiti digitalnih sistema.",
    image: "/protest2.jpeg",
    participants: "650 ljudi prijavljeno",
    location: "Subotica, Srbija",
    category: "Bezbednost",
    placeType: "Zatvoreni prostor"
  },
  {
    id: 7,
    title: "Cyber Security Konferencija",
    date: "2025-09-10",
    description: "Stručnjaci dele znanje o zaštiti digitalnih sistema.",
    image: "/protest2.jpeg",
    participants: "650 ljudi prijavljeno",
    location: "Subotica, Srbija",
    category: "Bezbednost",
    placeType: "Zatvoreni prostor"
  }
]
