import React, { useState, useEffect } from "react";
import AddButton from "../components/AddButton";
import "./Schedule.css";

type ScheduleItem = {
  time: string;
  text: string;
};

type Day = {
  id: number;
  name: string;
  schedule: ScheduleItem[];
};

type ScheduleProps = {
  startDate?: Date | null;
  endDate?: Date | null;
};

const Schedule = ({ startDate, endDate }: ScheduleProps) => {
  const [days, setDays] = useState<Day[]>([]);
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({});
  const [newTime, setNewTime] = useState("");
  const [newText, setNewText] = useState("");

  // Funkcija koja pravi niz datuma od startDate do endDate
  const generateDays = (start: Date, end: Date): Day[] => {
    const daysArray: Day[] = [];
    let current = new Date(start);
    let idCounter = 1;

    while (current <= end) {
      daysArray.push({
        id: idCounter++,
        name: `Dan ${daysArray.length + 1} (${current.toLocaleDateString()})`,
        schedule: [],
      });
      current.setDate(current.getDate() + 1);
    }

    return daysArray;
  };

  // Kada se startDate ili endDate promene, generiši nove dane
  useEffect(() => {
    if (!startDate || !endDate || startDate > endDate) {
      setDays([]);
      setExpandedDays({});
      return;
    }

    const generated = generateDays(startDate, endDate);
    setDays(generated);

    // Automatski prvo otvori prvi dan ako postoji
    if (generated.length > 0) {
      const expandedState: Record<number, boolean> = {};
      expandedState[generated[0].id] = true;
      setExpandedDays(expandedState);
    }
  }, [startDate, endDate]);

  const addScheduleItem = (dayId: number) => {
    if (!newTime.trim() || !newText.trim()) return;

    setDays((prevDays) =>
      prevDays.map((day) =>
        day.id === dayId
          ? {
              ...day,
              schedule: [
                ...day.schedule,
                { time: newTime.trim(), text: newText.trim() },
              ],
            }
          : day,
      ),
    );

    setNewTime("");
    setNewText("");
  };

  const toggleDay = (dayId: number) => {
    setExpandedDays((prev) => {
      if (prev[dayId]) {
        return { ...prev, [dayId]: false };
      }
      // Samo jedan dan može biti otvoren
      const newState: Record<number, boolean> = {};
      Object.keys(prev).forEach((key) => {
        newState[+key] = false;
      });
      newState[dayId] = true;
      return newState;
    });
  };

  return (
    <div className="schedule-container">
      <h2>Raspored</h2>

      {!startDate || !endDate ? (
        <div className="emptyMessageWrapper">
          <div className="emptyIcon">➕</div>
          <p className="emptyMessage">
            Morate uneti početni i završni datum da biste napravili raspored.
          </p>
        </div>
      ) : (
        <div className="days-list">
          {days.length === 0 && (
            <div className="emptyMessageWrapper">
              <div className="emptyIcon">ℹ️</div>
              <p className="emptyMessage">Nema dana za prikaz.</p>
            </div>
          )}
          {days.map((day) => (
            <div key={day.id} className="day-folder">
              <div
                className="day-header"
                onClick={() => toggleDay(day.id)}
                tabIndex={0}
                role="button"
                aria-expanded={!!expandedDays[day.id]}
              >
                <span>{day.name}</span>
              </div>

              {expandedDays[day.id] && (
                <>
                  <div className="scrollable">
                    <ul className="schedule-list">
                      {day.schedule.length === 0 && (
                        <li className="empty-message">
                          Nema aktivnosti za ovaj dan
                        </li>
                      )}
                      {day.schedule.map((item, idx) => (
                        <li key={idx}>
                          <strong>{item.time}</strong> • {item.text}
                        </li>
                      ))}
                    </ul>

                    <div className="input-group">
                      <input
                        type="time"
                        placeholder="Vreme"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Aktivnost"
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                      />
                      <AddButton
                        height="40px"
                        onClick={() => addScheduleItem(day.id)}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Schedule;
