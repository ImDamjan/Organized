import "./EventForm.css";

const EventForm = () => {
  return (
    <div className="event-form">
      <form>
        <div className="form-group">
          <label>Naziv događaja</label>
          <input type="text" name="naziv" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Organizator</label>
            <input type="text" name="organizator" />
          </div>
          <div className="form-group">
            <label>Broj posetilaca</label>
            <input type="number" name="broj_posetilaca" />
          </div>
        </div>

        <div className="form-group">
          <label>Opis</label>
          <textarea name="opis" rows="4" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Datum početka</label>
            <input type="date" name="datum_pocetka" />
          </div>
          <div className="form-group">
            <label>Datum završetka</label>
            <input type="date" name="datum_zavrsetka" />
          </div>
        </div>

        <div className="form-group">
          <label>Adresa</label>
          <input type="text" name="adresa" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Grad</label>
            <input type="text" name="grad" />
          </div>
          <div className="form-group">
            <label>Država</label>
            <input type="text" name="drzava" />
          </div>
        </div>

        <div className="form-group">
          <label>Kategorije</label>
          <input type="text" name="kategorije" />
        </div>

        <div className="form-tags">
          <button type="button" className="tag-btn">
            Obrazovanje
          </button>
          <button type="button" className="tag-btn">
            Na otvorenom
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
