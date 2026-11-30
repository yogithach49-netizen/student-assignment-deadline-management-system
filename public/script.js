
let studentId = null;
let availability = {};

const $ = id => document.getElementById(id);

function message(text) {
    $("message").textContent = text;
    alert(text);
}

async function api(path, method = "GET", data) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (studentId) {
        headers["x-student-id"] = String(studentId);
    }

    const response = await fetch("/api" + path, {
        method,
        headers,
        body: data === undefined ? undefined : JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }

    return result;
}

async function register() {
    try {
        await api("/auth/register", "POST", {
            email: $("email").value,
            password: $("password").value
        });

        message("Registration successful. Please log in.");
    } catch (error) {
        message(error.message);
    }
}

async function login() {
    try {
        const result = await api("/auth/login", "POST", {
            email: $("email").value,
            password: $("password").value
        });

        studentId = result.studentId;

        $("auth").hidden = true;
        $("workspace").hidden = false;

        await refresh();
        message("Login successful.");
    } catch (error) {
        message(error.message);
    }
}

function logout() {
    studentId = null;
    availability = {};
    $("password").value = "";
    $("studyPlan").textContent = "";
    $("auth").hidden = false;
    $("workspace").hidden = true;
    message("Logged out successfully.");
}

async function refresh() {
    await loadCourses();
    await loadAssignments();
    await loadDashboard();
}

async function addCourse() {
    try {
        await api("/courses", "POST", {
            name: $("courseName").value
        });

        $("courseName").value = "";
        await loadCourses();
        message("Course added successfully.");
    } catch (error) {
        message(error.message);
    }
}

async function loadCourses() {
    const courses = await api("/courses");

    $("courseList").replaceChildren();
    $("courseId").replaceChildren();

    courses.forEach(course => {
        const li = document.createElement("li");
        li.textContent = course.name;
        $("courseList").appendChild(li);

        const option = document.createElement("option");
        option.value = course.id;
        option.textContent = course.name;
        $("courseId").appendChild(option);
    });
}

async function addAssignment() {
    try {
        await api("/assignments", "POST", {
            courseId: $("courseId").value,
            title: $("title").value,
            dueDate: $("dueDate").value,
            priority: $("priority").value,
            estimatedHours: Number($("estimatedHours").value)
        });

        $("title").value = "";
        await refresh();
        message("Assignment added successfully.");
    } catch (error) {
        message(error.message);
    }
}

async function loadAssignments() {
    const assignments = await api("/assignments");

    $("assignmentList").replaceChildren();

    assignments.forEach(assignment => {
        const row = document.createElement("tr");

        [
            assignment.title,
            assignment.dueDate,
            assignment.priority,
            assignment.status
        ].forEach(value => {
            const cell = row.insertCell();
            cell.textContent = value;
        });

        const actions = row.insertCell();

        const complete = document.createElement("button");
        complete.textContent = "Complete";
        complete.disabled = assignment.status === "Completed";
        complete.onclick = () => completeAssignment(assignment.id);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.onclick = () => deleteAssignment(assignment.id);

        actions.append(complete, remove);
        $("assignmentList").appendChild(row);
    });
}

async function completeAssignment(id) {
    try {
        await api("/assignments/" + id, "PATCH", {
            status: "Completed"
        });

        await refresh();
        message("Assignment completed.");
    } catch (error) {
        message(error.message);
    }
}

async function deleteAssignment(id) {
    if (!confirm("Delete this assignment?")) return;

    try {
        await api("/assignments/" + id, "DELETE");
        await refresh();
        message("Assignment deleted.");
    } catch (error) {
        message(error.message);
    }
}

async function loadDashboard() {
    try {
        const data = await api("/dashboard");

        $("total").textContent = data.total;
        $("pending").textContent = data.pending;
        $("completed").textContent = data.completed;
        $("overdue").textContent = data.overdue;
        $("percentage").textContent =
            data.completionPercentage + "%";
    } catch (error) {
        message(error.message);
    }
}

async function saveAvailability() {
    try {
        const date = $("availableDate").value;
        const hours = Number($("availableHours").value);

        if (!date || hours < 0 || hours > 24) {
            throw new Error("Enter a valid date and hours.");
        }

        availability[date] = hours;

        await api("/plan/availability", "PUT", {
            hoursByDate: availability
        });

        message("Study availability saved.");
    } catch (error) {
        message(error.message);
    }
}

async function generatePlan() {
    try {
        const plan = await api("/plan/today");

        $("studyPlan").textContent =
            JSON.stringify(plan, null, 2);

        message("Study plan generated.");
    } catch (error) {
        message(error.message);
    }
}
