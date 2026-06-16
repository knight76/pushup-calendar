import { useEffect, useState } from "react";
import "./App.css";

type RecordMap = {
    [date: string]: {
        pushups: number;
        pullups: number;
    };
};

function formatDate(date: Date) {
    return date.toISOString().split("T")[0];
}

export default function App() {
    const [selectedDate, setSelectedDate] = useState(
        formatDate(new Date())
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

    const current = records[selectedDate] || {
        pushups: 0,
        pullups: 0,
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
            <h1>💪 Workout Tracker</h1>

            <input
                type="date"
                value={selectedDate}
                onChange={(e) =>
                    setSelectedDate(e.target.value)
                }
            />

            <div className="card">
                <h2>{selectedDate}</h2>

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