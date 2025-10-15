import json
import sys
from ortools.sat.python import cp_model

# -------------------- Input --------------------
data = json.loads(sys.argv[1])
output_file = sys.argv[2] if len(sys.argv) > 2 else "timetableOutput.json"
courses = data['courses']       # list of course objects
faculties = data['faculties']   # list of faculty objects
rooms = data['rooms']           # list of room objects
sections = data['sections']     # list of section names

# -------------------- Debug print input --------------------
print("Courses:", courses)
print("Faculties:", faculties)
print("Rooms:", rooms)
print("Sections:", sections)

# -------------------- Settings --------------------
days = ["Mon", "Tue", "Wed", "Thu", "Fri"]

# 9 periods per day for theory
period_times = {
    0: "8:00-8:50",
    1: "9:00-9:50",
    2: "10:00-10:50",
    3: "11:00-11:50",
    4: "12:00-12:50",
    5: "1:30-2:20",
    6: "2:30-3:20",
    7: "3:30-4:20",
    8: "4:30-5:20"
}
periods_per_day = len(period_times)

# -------------------- Model --------------------
model = cp_model.CpModel()
course_vars = {}  # (course_idx, section_idx, day_idx, period_idx) -> var
combos_per_course = []  # allowed faculty-room combos per course

# -------------------- Faculty-Room combos --------------------
for course in courses:
    allowed_faculties = [i for i, f in enumerate(faculties) if course['code'] in f['canTeach']]
    if course.get('type', 'theory') == 'lab':
        allowed_rooms = [i for i, r in enumerate(rooms) if r['type'] == 'lab']
    else:
        allowed_rooms = [i for i, r in enumerate(rooms) if r['type'] == 'lecture']
    combos = [(f_idx, r_idx) for f_idx in allowed_faculties for r_idx in allowed_rooms]
    combos_per_course.append(combos)

# -------------------- Variables --------------------
for c_idx, course in enumerate(courses):
    course_type = course.get('type', 'theory')
    lab_hours = 3 if course_type == 'lab' else 0
    for s_idx, section in enumerate(course['sections']):
        for d_idx in range(len(days)):
            for p_idx in range(periods_per_day):
                # Only create lab variable if it fits in day or can spill to next day
                if course_type == 'lab' and p_idx + lab_hours > periods_per_day:
                    continue
                if combos_per_course[c_idx]:
                    course_vars[(c_idx, s_idx, d_idx, p_idx)] = model.NewIntVar(
                        0, len(combos_per_course[c_idx]) - 1,
                        f"c{c_idx}_s{s_idx}_d{d_idx}_p{p_idx}"
                    )

# -------------------- Section no-overlap --------------------
for s_idx, section in enumerate(sections):
    for d_idx in range(len(days)):
        for p_idx in range(periods_per_day):
            vars_in_slot = [course_vars[(c_idx, s_idx, d_idx, p_idx)]
                            for c_idx, course in enumerate(courses)
                            if (c_idx, s_idx, d_idx, p_idx) in course_vars]
            if len(vars_in_slot) > 1:
                model.AddAllDifferent(vars_in_slot)

# -------------------- Faculty & Room constraints --------------------
for d_idx in range(len(days)):
    for p_idx in range(periods_per_day):
        # Faculty
        for f_idx in range(len(faculties)):
            assigned_vars = []
            for c_idx, course in enumerate(courses):
                for s_idx, section in enumerate(course['sections']):
                    key = (c_idx, s_idx, d_idx, p_idx)
                    if key in course_vars:
                        for combo_idx, combo in enumerate(combos_per_course[c_idx]):
                            if combo[0] == f_idx:
                                b = model.NewBoolVar(f"fac{f_idx}_c{c_idx}_s{s_idx}_d{d_idx}_p{p_idx}")
                                model.Add(course_vars[key] == combo_idx).OnlyEnforceIf(b)
                                assigned_vars.append(b)
            if assigned_vars:
                model.Add(sum(assigned_vars) <= 1)
        # Room
        for r_idx in range(len(rooms)):
            assigned_vars = []
            for c_idx, course in enumerate(courses):
                for s_idx, section in enumerate(course['sections']):
                    key = (c_idx, s_idx, d_idx, p_idx)
                    if key in course_vars:
                        for combo_idx, combo in enumerate(combos_per_course[c_idx]):
                            if combo[1] == r_idx:
                                b = model.NewBoolVar(f"room{r_idx}_c{c_idx}_s{s_idx}_d{d_idx}_p{p_idx}")
                                model.Add(course_vars[key] == combo_idx).OnlyEnforceIf(b)
                                assigned_vars.append(b)
            if assigned_vars:
                model.Add(sum(assigned_vars) <= 1)

# -------------------- Solve --------------------
solver = cp_model.CpSolver()
solver.parameters.max_time_in_seconds = 30
status = solver.Solve(model)

if status == cp_model.OPTIMAL:
    print("OPTIMAL solution found")
elif status == cp_model.FEASIBLE:
    print("FEASIBLE solution found")
else:
    print("No solution found")

# -------------------- Build Result --------------------
result = []
if status in [cp_model.OPTIMAL, cp_model.FEASIBLE]:
    for c_idx, course in enumerate(courses):
        course_type = course.get('type', 'theory')
        lab_hours = 3 if course_type == 'lab' else 1
        for s_idx, section in enumerate(course['sections']):
            for d_idx, day in enumerate(days):
                for p_idx in range(periods_per_day):
                    key = (c_idx, s_idx, d_idx, p_idx)
                    if key in course_vars:
                        val = solver.Value(course_vars[key])
                        faculty_idx, room_idx = combos_per_course[c_idx][val]

                        # If lab, span multiple periods
                        periods = [p_idx + i for i in range(lab_hours) if p_idx + i < periods_per_day]

                        for per in periods:
                            result.append({
                                "courseCode": course['code'],
                                "section": section,
                                "day": day,
                                "period": per + 1,
                                "periodTime": period_times[per],
                                "facultyId": faculties[faculty_idx]['_id'],
                                "roomId": rooms[room_idx]['_id']
                            })

# -------------------- Output --------------------

# Save timetable to file instead of printing
with open(output_file, "w") as f:
    json.dump(result, f, indent=2)

print(f"Timetable saved to {output_file}")

