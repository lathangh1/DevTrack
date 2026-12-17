
// ==========================================
// 1. BACKEND API URL
// ==========================================

const API_URL = "http://localhost:5000/api/projects";


// ==========================================
// 2. PROJECT VARIABLES
// ==========================================

// Store projects retrieved from backend
let projects = [];

// Track which project is being edited
let editingProjectId = null;


// ==========================================
// 3. CONNECT HTML ELEMENTS
// ==========================================

const projectForm = document.getElementById("projectForm");

const projectNameInput = document.getElementById("projectName");
const projectDescriptionInput = document.getElementById("projectDescription");
const projectStatusInput = document.getElementById("projectStatus");

const projectList = document.getElementById("projectList");
const createProjectBtn = document.getElementById("createProjectBtn");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const sortProjects = document.getElementById("sortProjects");

// Dashboard elements
const totalProjects = document.getElementById("totalProjects");
const pendingProjects = document.getElementById("pendingProjects");
const inProgressProjects = document.getElementById("inProgressProjects");
const completedProjects = document.getElementById("completedProjects");


// ==========================================
// 4. CREATE AND UPDATE PROJECTS
// ==========================================

projectForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const projectName = projectNameInput.value.trim();
    const projectDescription = projectDescriptionInput.value.trim();
    const projectStatus = projectStatusInput.value;

    try {

        // UPDATE PROJECT
        if (editingProjectId !== null) {

            const response = await fetch(
                `${API_URL}/${editingProjectId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: projectName,
                        description: projectDescription,
                        status: projectStatus
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Project update failed");
            }

            // Update frontend array
            projects = projects.map(project =>
                project.id === editingProjectId ? result.data : project
            );

            console.log("Project updated:", result.data);

            editingProjectId = null;

        }

        // CREATE PROJECT
        else {

            const response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: projectName,
                        description: projectDescription,
                        status: projectStatus
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Project creation failed");
            }

            // Add backend response to frontend array
            projects.push(result.data);

            console.log("Project created:", result.data);

        }

        // Refresh project display
        displayProjects();

        // Clear form
        projectForm.reset();

        // Reset button
        createProjectBtn.textContent = "Create Project";

    }

    catch (error) {

        console.error("Error:", error);

        alert("Something went wrong: " + error.message);

    }

});


// ==========================================
// 5. DISPLAY PROJECTS
// ==========================================

function displayProjects() {

    // Clear previous project cards
    projectList.innerHTML = "";

    // Update dashboard
    updateDashboard();

    // Get search and filter values
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedStatus = filterStatus.value;

    // Filter projects
    const filteredProjects = projects.filter(function(project) {

        const matchesName = project.name.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            project.status === selectedStatus;

        return matchesName && matchesStatus;

    });

    // Sort filtered projects
    const sortedProjects = [...filteredProjects];

    if (sortProjects.value === "name-asc") {

        sortedProjects.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    }

    else if (sortProjects.value === "name-desc") {

        sortedProjects.sort((a, b) =>
            b.name.localeCompare(a.name)
        );

    }

    else if (sortProjects.value === "newest") {

        sortedProjects.sort((a, b) => b.id - a.id);

    }

    else if (sortProjects.value === "oldest") {

        sortedProjects.sort((a, b) => a.id - b.id);

    }


    // Display projects
    sortedProjects.forEach(function(project) {

        const card = document.createElement("div");

        // Project name
        const heading = document.createElement("h3");
        heading.textContent = project.name;

        // Project description
        const description = document.createElement("p");
        description.textContent = project.description;

        // Project status
        const status = document.createElement("span");
        status.textContent = project.status;

        status.classList.add("status-badge");

        status.classList.add(
            project.status.toLowerCase().replace(" ", "-")
        );

        // Edit button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            editProject(project.id);

        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteProject(project.id);

        });

        // Add elements to card
        card.appendChild(heading);
        card.appendChild(description);
        card.appendChild(status);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        // Add card to project list
        projectList.appendChild(card);

    });


    // Show message if no projects match
    if (filteredProjects.length === 0) {

        const message = document.createElement("p");

        message.textContent = "No projects found.";

        projectList.appendChild(message);

    }

}


// ==========================================
// 6. UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    // Total projects
    totalProjects.textContent = projects.length;

    // Pending projects
    pendingProjects.textContent = projects.filter(function(project) {

        return project.status === "Pending";

    }).length;

    // In Progress projects
    inProgressProjects.textContent = projects.filter(function(project) {

        return project.status === "In Progress";

    }).length;

    // Completed projects
    completedProjects.textContent = projects.filter(function(project) {

        return project.status === "Completed";

    }).length;

}


// ==========================================
// 7. SEARCH PROJECTS
// ==========================================

searchInput.addEventListener("input", displayProjects);


// ==========================================
// 8. FILTER PROJECTS
// ==========================================

filterStatus.addEventListener("change", displayProjects);


// ==========================================
// 9. SORT PROJECTS
// ==========================================

sortProjects.addEventListener("change", displayProjects);


// ==========================================
// 10. EDIT PROJECT
// ==========================================

function editProject(id) {

    const project = projects.find(p => p.id === id);

    if (!project) return;

    projectNameInput.value = project.name;

    projectDescriptionInput.value = project.description;

    projectStatusInput.value = project.status;

    editingProjectId = id;

    createProjectBtn.textContent = "Update Project";

}


// ==========================================
// 11. DELETE PROJECT
// ==========================================

async function deleteProject(id) {

    // Ask for confirmation
    const confirmDelete = confirm(
        "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Project deletion failed");
        }

        // Remove deleted project from frontend array
        projects = projects.filter(project => project.id !== id);

        // Refresh display
        displayProjects();

        // Reset form if deleted project was being edited
        if (editingProjectId === id) {

            editingProjectId = null;

            projectForm.reset();

            createProjectBtn.textContent = "Create Project";

        }

        console.log("Project deleted:", result);

    }

    catch (error) {

        console.error("Delete error:", error);

        alert("Something went wrong: " + error.message);

    }

}


// ==========================================
// 12. GET PROJECTS FROM BACKEND
// ==========================================

async function getProjects() {

    try {

        const response = await fetch(API_URL);

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to retrieve projects");
        }

        // Store backend projects
        projects = result.data;

        // Display projects
        displayProjects();

        console.log("Projects retrieved successfully:", projects);

    }

    catch (error) {

        console.error("Error fetching projects:", error);

        alert("Unable to load projects. Please check your backend server.");

    }

}


// ==========================================
// 13. LOAD PROJECTS WHEN PAGE OPENS
// ==========================================

getProjects();
