import React from "react";
import Navbar from "./editEventPage/Navbar";
import Footer from "./components/Footer";
import partyImg from '../assets/images/party.svg';
import "./ONama.css";

const ONama = () => {
  return (
    <>
      <Navbar />
      <div className="about-container">
        <h1>O nama</h1>
        <div className="about-line"></div>
        <div className="about-content">
          <p>
            <b>Organized</b> je studentski projekat nastao kao rezultat zajedničkog rada četvorice studenata sa Prirodno-matematičkog fakulteta u Kragujevcu: Damjana, Danila, Đorđa i Andrije.
          </p>
          <p>
            Naša ideja bila je da napravimo aplikaciju koja će omogućiti jednostavno organizovanje i praćenje događaja, bilo da su u pitanju sportske aktivnosti, kulturne manifestacije ili druge vrste okupljanja.
          </p>
          <p>
            Trudili smo se da spojimo savremene IT tehnologije, intuitivan dizajn i praktične funkcionalnosti kako bismo korisnicima olakšali svakodnevicu i učinili događaje dostupnim na samo nekoliko klikova.
          </p>
          <p>
            Projekat je razvijen u sklopu studija informatike, kao praktična primena stečenih znanja, ali i kao prilika da pokažemo kako timski rad i entuzijazam mogu da rezultiraju korisnim i inovativnim rešenjem.
          </p>
        </div>
        {/* Slobodno zameni path do slike/avatara po želji */}
        <img src={partyImg} alt="Naš tim" className="about-team-img" />
        <div className="about-quote">
            <q>Najveća vrednost događaja su ljudi koje povezuješ.</q>
        </div>
        <div className="about-mission">
          <b>Naša misija:</b>
          <br />
          <span>
            Da povezujemo ljude kroz događaje, olakšamo organizaciju i učinimo digitalnu svakodnevicu jednostavnijom i pristupačnijom svima.
          </span>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ONama;
