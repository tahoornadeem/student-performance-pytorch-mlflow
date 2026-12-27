"""SQLite storage layer for Student Management CRUD."""

from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "artifacts" / "students.db"

FEATURE_COLUMNS = [
    "Hours_Studied",
    "Attendance",
    "Parental_Involvement",
    "Access_to_Resources",
    "Extracurricular_Activities",
    "Sleep_Hours",
    "Previous_Scores",
    "Motivation_Level",
    "Internet_Access",
    "Tutoring_Sessions",
    "Family_Income",
    "Teacher_Quality",
    "School_Type",
    "Peer_Influence",
    "Physical_Activity",
    "Learning_Disabilities",
    "Parental_Education_Level",
    "Distance_from_Home",
    "Gender",
]

SEED_STUDENTS: List[Dict[str, Any]] = [
    {
        "roll_number": "WOF-301",
        "full_name": "Amina Tariq",
        "email": "amina.tariq@wingsoffreedom.edu",
        "grade_level": "Grade 12",
        "Hours_Studied": 29,
        "Attendance": 95,
        "Parental_Involvement": "High",
        "Access_to_Resources": "High",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 8,
        "Previous_Scores": 91,
        "Motivation_Level": "High",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 3,
        "Family_Income": "High",
        "Teacher_Quality": "High",
        "School_Type": "Private",
        "Peer_Influence": "Positive",
        "Physical_Activity": 4,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "Postgraduate",
        "Distance_from_Home": "Near",
        "Gender": "Female",
    },
    {
        "roll_number": "WOF-302",
        "full_name": "Bilal Hassan",
        "email": "bilal.hassan@wingsoffreedom.edu",
        "grade_level": "Grade 11",
        "Hours_Studied": 21,
        "Attendance": 86,
        "Parental_Involvement": "Medium",
        "Access_to_Resources": "Medium",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 7,
        "Previous_Scores": 78,
        "Motivation_Level": "Medium",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 2,
        "Family_Income": "Medium",
        "Teacher_Quality": "Medium",
        "School_Type": "Public",
        "Peer_Influence": "Neutral",
        "Physical_Activity": 3,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "College",
        "Distance_from_Home": "Moderate",
        "Gender": "Male",
    },
    {
        "roll_number": "WOF-303",
        "full_name": "Zainab Malik",
        "email": "zainab.malik@wingsoffreedom.edu",
        "grade_level": "Grade 12",
        "Hours_Studied": 10,
        "Attendance": 66,
        "Parental_Involvement": "Low",
        "Access_to_Resources": "Low",
        "Extracurricular_Activities": "No",
        "Sleep_Hours": 5,
        "Previous_Scores": 58,
        "Motivation_Level": "Low",
        "Internet_Access": "No",
        "Tutoring_Sessions": 0,
        "Family_Income": "Low",
        "Teacher_Quality": "Low",
        "School_Type": "Public",
        "Peer_Influence": "Negative",
        "Physical_Activity": 2,
        "Learning_Disabilities": "Yes",
        "Parental_Education_Level": "High School",
        "Distance_from_Home": "Far",
        "Gender": "Female",
    },
    {
        "roll_number": "WOF-304",
        "full_name": "Usman Farooq",
        "email": "usman.farooq@wingsoffreedom.edu",
        "grade_level": "Grade 10",
        "Hours_Studied": 26,
        "Attendance": 92,
        "Parental_Involvement": "High",
        "Access_to_Resources": "High",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 7,
        "Previous_Scores": 84,
        "Motivation_Level": "High",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 2,
        "Family_Income": "Medium",
        "Teacher_Quality": "High",
        "School_Type": "Private",
        "Peer_Influence": "Positive",
        "Physical_Activity": 5,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "College",
        "Distance_from_Home": "Near",
        "Gender": "Male",
    },
    {
        "roll_number": "WOF-305",
        "full_name": "Hira Nawaz",
        "email": "hira.nawaz@wingsoffreedom.edu",
        "grade_level": "Grade 11",
        "Hours_Studied": 18,
        "Attendance": 80,
        "Parental_Involvement": "Medium",
        "Access_to_Resources": "High",
        "Extracurricular_Activities": "No",
        "Sleep_Hours": 7,
        "Previous_Scores": 73,
        "Motivation_Level": "Medium",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 1,
        "Family_Income": "Medium",
        "Teacher_Quality": "High",
        "School_Type": "Public",
        "Peer_Influence": "Positive",
        "Physical_Activity": 3,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "College",
        "Distance_from_Home": "Near",
        "Gender": "Female",
    },
    {
        "roll_number": "WOF-306",
        "full_name": "Hamza Qureshi",
        "email": "hamza.qureshi@wingsoffreedom.edu",
        "grade_level": "Grade 10",
        "Hours_Studied": 13,
        "Attendance": 71,
        "Parental_Involvement": "Low",
        "Access_to_Resources": "Medium",
        "Extracurricular_Activities": "No",
        "Sleep_Hours": 6,
        "Previous_Scores": 62,
        "Motivation_Level": "Low",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 0,
        "Family_Income": "Low",
        "Teacher_Quality": "Medium",
        "School_Type": "Public",
        "Peer_Influence": "Negative",
        "Physical_Activity": 2,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "High School",
        "Distance_from_Home": "Far",
        "Gender": "Male",
    },
    {
        "roll_number": "WOF-307",
        "full_name": "Sana Iqbal",
        "email": "sana.iqbal@wingsoffreedom.edu",
        "grade_level": "Grade 12",
        "Hours_Studied": 33,
        "Attendance": 97,
        "Parental_Involvement": "High",
        "Access_to_Resources": "High",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 8,
        "Previous_Scores": 93,
        "Motivation_Level": "High",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 4,
        "Family_Income": "High",
        "Teacher_Quality": "High",
        "School_Type": "Private",
        "Peer_Influence": "Positive",
        "Physical_Activity": 4,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "Postgraduate",
        "Distance_from_Home": "Near",
        "Gender": "Female",
    },
    {
        "roll_number": "WOF-308",
        "full_name": "Saad Ahmed",
        "email": "saad.ahmed@wingsoffreedom.edu",
        "grade_level": "Grade 11",
        "Hours_Studied": 16,
        "Attendance": 76,
        "Parental_Involvement": "Medium",
        "Access_to_Resources": "Low",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 6,
        "Previous_Scores": 68,
        "Motivation_Level": "Medium",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 1,
        "Family_Income": "Medium",
        "Teacher_Quality": "Medium",
        "School_Type": "Public",
        "Peer_Influence": "Neutral",
        "Physical_Activity": 4,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "High School",
        "Distance_from_Home": "Moderate",
        "Gender": "Male",
    },
    {
        "roll_number": "WOF-309",
        "full_name": "Mariam Siddiqui",
        "email": "mariam.siddiqui@wingsoffreedom.edu",
        "grade_level": "Grade 10",
        "Hours_Studied": 24,
        "Attendance": 89,
        "Parental_Involvement": "High",
        "Access_to_Resources": "Medium",
        "Extracurricular_Activities": "Yes",
        "Sleep_Hours": 7,
        "Previous_Scores": 82,
        "Motivation_Level": "High",
        "Internet_Access": "Yes",
        "Tutoring_Sessions": 2,
        "Family_Income": "Medium",
        "Teacher_Quality": "High",
        "School_Type": "Public",
        "Peer_Influence": "Positive",
        "Physical_Activity": 3,
        "Learning_Disabilities": "No",
        "Parental_Education_Level": "College",
        "Distance_from_Home": "Near",
        "Gender": "Female",
    },
    {
        "roll_number": "WOF-310",
        "full_name": "Daniyal Raza",
        "email": "daniyal.raza@wingsoffreedom.edu",
        "grade_level": "Grade 12",
        "Hours_Studied": 11,
        "Attendance": 68,
        "Parental_Involvement": "Low",
        "Access_to_Resources": "Low",
        "Extracurricular_Activities": "No",
        "Sleep_Hours": 5,
        "Previous_Scores": 61,
        "Motivation_Level": "Low",
        "Internet_Access": "No",
        "Tutoring_Sessions": 1,
        "Family_Income": "Low",
        "Teacher_Quality": "Low",
        "School_Type": "Public",
        "Peer_Influence": "Neutral",
        "Physical_Activity": 1,
        "Learning_Disabilities": "Yes",
        "Parental_Education_Level": "High School",
        "Distance_from_Home": "Far",
        "Gender": "Male",
    },
]


def _connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(predict_fn: Callable[[Dict[str, Any]], Dict[str, Any]]) -> None:
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                roll_number TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                grade_level TEXT NOT NULL,
                Hours_Studied INTEGER NOT NULL,
                Attendance INTEGER NOT NULL,
                Parental_Involvement TEXT NOT NULL,
                Access_to_Resources TEXT NOT NULL,
                Extracurricular_Activities TEXT NOT NULL,
                Sleep_Hours INTEGER NOT NULL,
                Previous_Scores INTEGER NOT NULL,
                Motivation_Level TEXT NOT NULL,
                Internet_Access TEXT NOT NULL,
                Tutoring_Sessions INTEGER NOT NULL,
                Family_Income TEXT NOT NULL,
                Teacher_Quality TEXT NOT NULL,
                School_Type TEXT NOT NULL,
                Peer_Influence TEXT NOT NULL,
                Physical_Activity INTEGER NOT NULL,
                Learning_Disabilities TEXT NOT NULL,
                Parental_Education_Level TEXT NOT NULL,
                Distance_from_Home TEXT NOT NULL,
                Gender TEXT NOT NULL,
                predicted_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM students").fetchone()[0]
        if count == 0:
            now = datetime.now(timezone.utc).isoformat()
            for row in SEED_STUDENTS:
                pred = predict_fn({k: row[k] for k in FEATURE_COLUMNS})
                cols = ["roll_number", "full_name", "email", "grade_level"] + FEATURE_COLUMNS + [
                    "predicted_score",
                    "risk_level",
                    "created_at",
                    "updated_at",
                ]
                vals = (
                    [row["roll_number"], row["full_name"], row["email"], row["grade_level"]]
                    + [row[k] for k in FEATURE_COLUMNS]
                    + [pred["predicted_score"], pred["risk_level"], now, now]
                )
                placeholders = ",".join("?" for _ in cols)
                conn.execute(f"INSERT INTO students ({','.join(cols)}) VALUES ({placeholders})", vals)
            conn.commit()


def list_students(search: Optional[str] = None, risk_level: Optional[str] = None) -> List[Dict[str, Any]]:
    query = "SELECT * FROM students WHERE 1=1"
    params: List[Any] = []
    if search:
        like = f"%{search.strip()}%"
        query += " AND (full_name LIKE ? OR roll_number LIKE ? OR email LIKE ?)"
        params.extend([like, like, like])
    if risk_level and risk_level != "All":
        query += " AND risk_level = ?"
        params.append(risk_level)
    query += " ORDER BY id DESC"
    with _connect() as conn:
        rows = conn.execute(query, params).fetchall()
    return [dict(r) for r in rows]


def get_student(student_id: int) -> Optional[Dict[str, Any]]:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
    return dict(row) if row else None


def create_student(data: Dict[str, Any], pred: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    cols = ["roll_number", "full_name", "email", "grade_level"] + FEATURE_COLUMNS + [
        "predicted_score",
        "risk_level",
        "created_at",
        "updated_at",
    ]
    vals = (
        [data["roll_number"], data["full_name"], data["email"], data["grade_level"]]
        + [data[k] for k in FEATURE_COLUMNS]
        + [pred["predicted_score"], pred["risk_level"], now, now]
    )
    placeholders = ",".join("?" for _ in cols)
    with _connect() as conn:
        cur = conn.execute(f"INSERT INTO students ({','.join(cols)}) VALUES ({placeholders})", vals)
        conn.commit()
        new_id = cur.lastrowid
    return get_student(new_id)  # type: ignore[arg-type,return-value]


def update_student(student_id: int, data: Dict[str, Any], pred: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    existing = get_student(student_id)
    if not existing:
        return None
    now = datetime.now(timezone.utc).isoformat()
    cols = ["roll_number", "full_name", "email", "grade_level"] + FEATURE_COLUMNS + [
        "predicted_score",
        "risk_level",
        "updated_at",
    ]
    vals = (
        [data["roll_number"], data["full_name"], data["email"], data["grade_level"]]
        + [data[k] for k in FEATURE_COLUMNS]
        + [pred["predicted_score"], pred["risk_level"], now, student_id]
    )
    assignments = ", ".join(f"{c} = ?" for c in cols)
    with _connect() as conn:
        conn.execute(f"UPDATE students SET {assignments} WHERE id = ?", vals)
        conn.commit()
    return get_student(student_id)


def delete_student(student_id: int) -> bool:
    with _connect() as conn:
        cur = conn.execute("DELETE FROM students WHERE id = ?", (student_id,))
        conn.commit()
    return cur.rowcount > 0
