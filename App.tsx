import { useEffect, useState } from "react";
import "./App.css";

type RecordMap = {
    [date: string]: {
        pushups: number;
        pullups: number;
    };
};

function formatDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string) {
    const [year, month, day] = dateKey.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function getMonthDays(year: number, month: number) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    const days = [];

    for (let i = firstDay.getDay() - 1; i >= 0; i--) {
        const date = new Date(year, month - 1, prevLastDay.getDate() - i);
        days.push({
            date,
            key: formatDate(date),
            currentMonth: false,
        });
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        days.push({
            date,
            key: formatDate(date),
            currentMonth: true,
        });
    }

    const remainingDays = 7 - (days.length % 7);

    if (remainingDays < 7) {
        for (let day = 1; day <= remainingDays; day++) {
            const date = new Date(year, month + 1, day);
            days.push({
                date,
                key: formatDate(date),
                currentMonth: false,
            });
        }
    }

    return days;
}

export default function App() {
    const todayKey = formatDate(new Date());
    const [selectedDate, setSelectedDate] = useState(todayKey);
    const selectedDateValue = parseDateKey(selectedDate);
    const [visibleMonth, setVisibleMonth] = useState(
        new Date(
            selectedDateValue.getFullYear(),
            selectedDateValue.getMonth(),
            1
        )
    );
    const [records, setRecords] = useState<RecordMap>({});

    useEffect(() => {
        const saved = localStorage.getItem("workout-records");

        if (saved) {
            setRecords(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(
            "workout-records",
            JSON.stringify(records)
        );
    }, [records]);

    const monthDays = getMonthDays(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth()
    );

    const current = records[selectedDate] || {
        pushups: 0,
        pullups: 0,
    };

    const monthRecords = monthDays
        .filter((day) => day.currentMonth)
        .map((day) => records[day.key] || { pushups: 0, pullups: 0 });

    const monthPushups = monthRecords.reduce(
        (sum, record) => sum + record.pushups,
        0
    );
    const monthPullups = monthRecords.reduce(
        (sum, record) => sum + record.pullups,
        0
    );

    const goToPreviousMonth = () => {
        setVisibleMonth(
            new Date(
                visibleMonth.getFullYear(),
                visibleMonth.getMonth() - 1,
                1
            )
        );
    };

    const goToNextMonth = () => {
        setVisibleMonth(
            new Date(
                visibleMonth.getFullYear(),
                visibleMonth.getMonth() + 1,
                1
            )
        );
    };

    const goToToday = () => {
        const today = new Date();
        setSelectedDate(formatDate(today));
        setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    };

    const selectDate = (dateKey: string) => {
        const date = parseDateKey(dateKey);

        setSelectedDate(dateKey);
        setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    };

    const addPushup = () => {
        setRecords((prev) => ({
            ...prev,
            [selectedDate]: {
                pushups:
                    (prev[selectedDate]?.pushups || 0) + 10,
                pullups:
                    prev[selectedDate]?.pullups || 0,
            },
        }));
    };

    const addPullup = () => {
        setRecords((prev) => ({
            ...prev,
            [selectedDate]: {
                pushups:
                    prev[selectedDate]?.pushups || 0,
                pullups:
                    (prev[selectedDate]?.pullups || 0) + 10,
            },
        }));
    };

    return (
        <div className="container">
            <header className="page-header">
                <h1>Workout Tracker</h1>
                <button className="today-button" onClick={goToToday}>
                    오늘
                </button>
            </header>

            <section className="calendar-panel">
                <div className="calendar-header">
                    <button
                        className="month-button"
                        onClick={goToPreviousMonth}
                        aria-label="이전 달"
                    >
                        ◀
                    </button>
                    <div>
                        <h2>
                            {visibleMonth.getFullYear()}년{" "}
                            {visibleMonth.getMonth() + 1}월
                        </h2>
                        <p>
                            팔굽혀펴기 {monthPushups}회 · 턱걸이{" "}
                            {monthPullups}회
                        </p>
                    </div>
                    <button
                        className="month-button"
                        onClick={goToNextMonth}
                        aria-label="다음 달"
                    >
                        ▶
                    </button>
                </div>

                <div className="calendar-weekdays">
                    {["일", "월", "화", "수", "목", "금", "토"].map(
                        (day) => (
                            <div key={day}>{day}</div>
                        )
                    )}
                </div>

                <div className="calendar-grid">
                    {monthDays.map((day) => {
                        const record = records[day.key] || {
                            pushups: 0,
                            pullups: 0,
                        };
                        const total = record.pushups + record.pullups;
                        const isSelected = day.key === selectedDate;
                        const isToday = day.key === todayKey;

                        return (
                            <button
                                key={day.key}
                                className={[
                                    "calendar-day",
                                    day.currentMonth ? "" : "muted",
                                    isSelected ? "selected" : "",
                                    isToday ? "today" : "",
                                ]
                                    .filter(Boolean)
                                    .join(" ")}
                                onClick={() => selectDate(day.key)}
                            >
                                <span className="day-number">
                                    {day.date.getDate()}
                                </span>
                                {total > 0 && (
                                    <span className="day-total">
                                        {total}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </section>

            <div className="card">
                <div className="record-header">
                    <h2>{selectedDate}</h2>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => selectDate(e.target.value)}
                    />
                </div>

                <div className="stat">
                    <span>팔굽혀펴기</span>
                    <strong>{current.pushups}</strong>
                </div>

                <button onClick={addPushup}>
                    +10 팔굽혀펴기
                </button>

                <div className="stat">
                    <span>턱걸이</span>
                    <strong>{current.pullups}</strong>
                </div>

                <button onClick={addPullup}>
                    +10 턱걸이
                </button>
            </div>
        </div>
    );
}
