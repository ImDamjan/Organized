import { useState, useEffect, useMemo } from "react";
import AddButton from "../components/AddButton";
import "./Schedule.css";
import EmptyMessage from "./EmptyMessage";
import { useFormContext } from "react-hook-form";
import { useLang } from "../../context/LanguageContext";

type ScheduleItem = {
  vreme: string;
  aktivnost: string;
  datum: string;
};

type Day = {
  id: number;
  name: string;
  schedule: ScheduleItem[];
  date: string;
};

const Schedule = () => {
  const { t, lang } = useLang();

  const { watch, setValue } = useFormContext<FinalPayload>();

  const raspored: ScheduleItem[] = watch("form.raspored") || [];
  const startDate: Date | null = watch("form.datumPocetka") || null;
  const endDate: Date | null = watch("form.datumZavrsetka") || null;

  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({});
  const [newTime, setNewTime] = useState("");
  const [newText, setNewText] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editDayId, setEditDayId] = useState<number | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const locale = lang === "sr" ? "sr-Latn-RS" : "en-GB";

  const generateDays = (start: Date, end: Date): Day[] => {
    const daysArray: Day[] = [];
    let current = new Date(start);
    let idCounter = 1;

    while (current <= end) {
      const isoDate = current.toISOString().split("T")[0];
      const labelDate = current.toLocaleDateString(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      daysArray.push({
        id: idCounter++,
        name: `${t("scheduleDayPrefix")} ${daysArray.length + 1} (${labelDate})`,
        schedule: [],
        date: isoDate,
      });
      current.setDate(current.getDate() + 1);
    }

    return daysArray;
  };

  const days = useMemo(() => {
    if (!startDate || !endDate || startDate > endDate) return [];

    const daysArray = generateDays(startDate, endDate);

    const grouped = raspored.reduce<Record<string, ScheduleItem[]>>(
      (acc, item) => {
        if (!acc[item.datum]) acc[item.datum] = [];
        acc[item.datum].push({
          vreme: item.vreme,
          aktivnost: item.aktivnost,
          datum: item.datum,
        });
        return acc;
      },
      {},
    );

    return daysArray.map((day) => ({
      ...day,
      schedule: grouped[day.date] || [],
    }));
  }, [startDate, endDate, raspored]);

  useEffect(() => {
    if (days.length > 0 && Object.keys(expandedDays).length === 0) {
      setExpandedDays({ [days[0].id]: true });
    }
  }, [days]);

  const addScheduleItem = (dayId: number) => {
    if (!newTime.trim() || !newText.trim()) return;

    const day = days.find((d) => d.id === dayId);
    if (!day) return;

    const updatedRaspored =
      editMode && editDayId === dayId && editIndex !== null
        ? raspored.map((item, idx) => {
            return idx === editIndex
              ? {
                  vreme: newTime.trim(),
                  aktivnost: newText.trim(),
                  datum: day.date,
                }
              : item;
          })
        : [
            ...raspored,
            {
              vreme: newTime.trim(),
              aktivnost: newText.trim(),
              datum: day.date,
            },
          ];

    setEditMode(false);
    setEditDayId(null);
    setEditIndex(null);

    setValue("form.raspored", updatedRaspored, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setNewTime("");
    setNewText("");
  };

  const deleteScheduleItem = (dayId: number, index: number) => {
    const day = days.find((d) => d.id === dayId);
    if (!day) return;

    const updatedRaspored = raspored.filter(
      (item, idx) => item.datum !== day.date || idx !== index,
    );

    setValue("form.raspored", updatedRaspored, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const toggleDay = (dayId: number) => {
    setExpandedDays((prev) => {
      if (prev[dayId]) return { ...prev, [dayId]: false };

      const newState: Record<number, boolean> = {};
      Object.keys(prev).forEach((key) => (newState[+key] = false));
      newState[dayId] = true;
      return newState;
    });
  };

  if (!startDate || !endDate) {
    return (
      <div className="schedule-container">
        <div className="topWrapperSadrzaj">
          <h1>{t("scheduleTitle")}</h1>
          <div className="error-message">&nbsp;</div>
        </div>
        <EmptyMessage svg="datum">
          {t("scheduleNeedDates")}
        </EmptyMessage>
      </div>
    );
  }

  return (
    <div className="schedule-container">
      <h1>{t("scheduleTitle")}</h1>

      {days.length === 0 ? (
        <EmptyMessage svg="datum">{t("scheduleNoDays")}</EmptyMessage>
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
                  <ul className="schedule-list">
                    {day.schedule.length === 0 && (
                      <li className="empty-message">
                        {t("scheduleNoActivities")}
                      </li>
                    )}
                    {day.schedule.map((item, idx) => (
                      <li key={idx}>
                        <div>
                          <strong>{item.vreme}</strong> • {item.aktivnost}
                        </div>
                        <div className="scheduleButtons">
                          <button
                            className="edit-button"
                            type="button"
                            onClick={() => {
                              setNewTime(item.vreme);
                              setNewText(item.aktivnost);
                              setEditMode(true);
                              setEditDayId(day.id);
                              setEditIndex(idx);
                            }}
                          >
                            ✏️
                          </button>
                          <button
                            className="delete-button"
                            type="button"
                            onClick={() => deleteScheduleItem(day.id, idx)}
                          >
                            🗑️
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="input-group">
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder={t("scheduleActivityPlaceholder")}
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                    />
                    <AddButton
                      height="40px"
                      isEdit={editMode}
                      isComplete={editMode}
                      onClick={() => addScheduleItem(day.id)}
                    />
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
