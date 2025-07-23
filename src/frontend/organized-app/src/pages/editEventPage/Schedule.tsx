import React, { useState, useEffect, useMemo } from "react";
import AddButton from "../components/AddButton";
import "./Schedule.css";
import EmptyMessage from "./EmptyMessage";
import { useFormContext } from "react-hook-form";

type ScheduleItem = {
  time: string;
  text: string;
};

type Day = {
  id: number;
  name: string;
  schedule: ScheduleItem[];
  date: string; // ISO date string YYYY-MM-DD
};

type ScheduleProps = {
  startDate?: Date | null;
  endDate?: Date | null;
  raspored: { vreme: string; aktivnost: string; datum: string }[];
  setRaspored: React.Dispatch<
    React.SetStateAction<{ vreme: string; aktivnost: string; datum: string }[]>
  >;
};

const Schedule = ({
  startDate,
  endDate,
  raspored,
  setRaspored,
}: ScheduleProps) => {
  const { setValue } = useFormContext();
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({});
  const [newTime, setNewTime] = useState("");
  const [newText, setNewText] = useState("");

  // Generate days between startDate and endDate with id and name
  const generateDays = (start: Date, end: Date): Day[] => {
    const daysArray: Day[] = [];
    let current = new Date(start);
    let idCounter = 1;

    while (current <= end) {
      const isoDate = current.toISOString().split("T")[0];
      daysArray.push({
        id: idCounter++,
        name: `Dan ${daysArray.length + 1} (${current.toLocaleDateString()})`,
        schedule: [],
        date: isoDate,
      });
      current.setDate(current.getDate() + 1);
    }

    return daysArray;
  };

  // Memoized days with schedule filled from raspored
  const days = useMemo(() => {
    if (!startDate || !endDate || startDate > endDate) return [];

    const daysArray = generateDays(startDate, endDate);

    // Group raspored items by date
    const grouped = raspored.reduce<Record<string, ScheduleItem[]>>(
      (acc, item) => {
        if (!acc[item.datum]) acc[item.datum] = [];
        acc[item.datum].push({ time: item.vreme, text: item.aktivnost });
        return acc;
      },
      {},
    );

    // Fill schedules for each day
    return daysArray.map((day) => ({
      ...day,
      schedule: grouped[day.date] || [],
    }));
  }, [startDate, endDate, raspored]);

  // On days change, if no expandedDays set, open first day by default
  useEffect(() => {
    if (days.length > 0 && Object.keys(expandedDays).length === 0) {
      setExpandedDays({ [days[0].id]: true });
    }
  }, [days, expandedDays]);

  // Add schedule item to a specific day - update raspored using setValue
  const addScheduleItem = (dayId: number) => {
    if (!newTime.trim() || !newText.trim()) return;

    const day = days.find((d) => d.id === dayId);
    if (!day) return;

    // Create new raspored array including the new item
    const newRaspored = [
      ...raspored,
      {
        vreme: newTime.trim(),
        aktivnost: newText.trim(),
        datum: day.date,
      },
    ];

    // Update react-hook-form value and local raspored state
    setValue("raspored", newRaspored, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setRaspored(newRaspored);

    // Clear inputs
    setNewTime("");
    setNewText("");
  };

  // Toggle day expansion: only one day expanded at a time
  const toggleDay = (dayId: number) => {
    setExpandedDays((prev) => {
      if (prev[dayId]) {
        return { ...prev, [dayId]: false };
      }
      const newState: Record<number, boolean> = {};
      Object.keys(prev).forEach((key) => {
        newState[+key] = false;
      });
      newState[dayId] = true;
      return newState;
    });
  };

  if (!startDate || !endDate) {
    return (
      <div className="schedule-container">
        <h1>Raspored</h1>
        <EmptyMessage svg="datum">
          Morate uneti početni i završni datum da biste napravili raspored!
        </EmptyMessage>
      </div>
    );
  }

  return (
    <div className="schedule-container">
      <h1>Raspored</h1>

      {days.length === 0 ? (
        <div className="emptyMessageWrapper">
          <div className="emptyIcon">ℹ️</div>
          <p className="emptyMessage">Nema dana za prikaz.</p>
        </div>
      ) : (
        <div className="days-list">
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
