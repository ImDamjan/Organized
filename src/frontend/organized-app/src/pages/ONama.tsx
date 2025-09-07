import React from "react";
import Navbar from "./editEventPage/Navbar";
import Footer from "./components/Footer";
import partyImg from "../assets/images/party.svg";
import "./ONama.css";
import { useLang } from "../context/LanguageContext";

const aboutContent = {
  sr: {
    title: "O nama",
    paragraphs: [
      "Organized je studentski projekat nastao kao rezultat zajedničkog rada četvorice studenata sa Prirodno-matematičkog fakulteta u Kragujevcu: Damjana, Danila, Đorđa i Andrije.",
      "Naša ideja bila je da napravimo aplikaciju koja će omogućiti jednostavno organizovanje i praćenje događaja, bilo da su u pitanju sportske aktivnosti, kulturne manifestacije ili druge vrste okupljanja.",
      "Trudili smo se da spojimo savremene IT tehnologije, intuitivan dizajn i praktične funkcionalnosti kako bismo korisnicima olakšali svakodnevicu i učinili događaje dostupnim na samo nekoliko klikova.",
      "Projekat je razvijen u sklopu studija informatike, kao praktična primena stečenih znanja, ali i kao prilika da pokažemo kako timski rad i entuzijazam mogu da rezultuju korisnim i inovativnim rešenjem."
    ],
    quote: "Najveća vrednost događaja su ljudi koje povezuješ.",
    missionTitle: "Naša misija:",
    missionText:
      "Da povezujemo ljude kroz događaje, olakšamo organizaciju i učinimo digitalnu svakodnevicu jednostavnijom i pristupačnijom svima.",
    imgAlt: "Naš tim"
  },
  en: {
    title: "About us",
    paragraphs: [
      "Organized is a student project created by four students of the Faculty of Science in Kragujevac: Damjan, Danilo, Djordje and Andrija.",
      "Our idea was to build an app that makes creating and following events easy—sports activities, cultural happenings or any other gatherings.",
      "We combined modern IT technologies, intuitive design and practical features to make events accessible in just a few clicks.",
      "The project was developed as a practical application of our studies and as a chance to show how teamwork and enthusiasm can produce a useful, innovative solution."
    ],
    quote: "The greatest value of an event are the people you connect.",
    missionTitle: "Our mission:",
    missionText:
      "To connect people through events, simplify organization and make everyday digital life easier and more accessible.",
    imgAlt: "Our team"
  }
};

const ONama: React.FC = () => {
  const { lang } = useLang();
  const c = aboutContent[lang];

  return (
    <>
      <Navbar />
      <div className="about-container">
        <h1>{c.title}</h1>
        <div className="about-line"></div>
        <div className="about-content">
          {c.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <img src={partyImg} alt={c.imgAlt} className="about-team-img" />
        <div className="about-quote">
          <q>{c.quote}</q>
        </div>
        <div className="about-mission">
          <b>{c.missionTitle}</b>
          <br />
            <span>{c.missionText}</span>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ONama;
