// Feature branch practice - Project Search

require("dotenv").config();


const NODE_ENV = process.env.NODE_ENV || "development";

if (NODE_ENV === "production") {
    console.log("Running in Production Mode");
} else {
    console.log("Running in Development Mode");
}

console.log(`Environment: ${NODE_ENV}`);

const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Server port
const PORT = process.env.PORT || 5000;


// 1. HOME API
app.get("/", (req, res) => {
    res.send("Welcome to DevTrack Backend!");
});

// 2. POST API - Create a project
// POST API - Create a new project
app.post("/api/projects", async (req, res, next) => {
    try {
        const { name, description, status } = req.body;

        // Validate project name
        if (!name || !name.trim()) {
            const error = new Error("Project name is required");
            error.status = 400;
            throw error;
        }

        // Validate description
        if (!description || !description.trim()) {
            const error = new Error("Project description is required");
            error.status = 400;
            throw error;
        }

        // Validate status
        const validStatuses = ["Pending", "In Progress", "Completed"];

        if (!validStatuses.includes(status)) {
            const error = new Error("Invalid project status");
            error.status = 400;
            throw error;
        }

        const result = await pool.query(
            `INSERT INTO projects (name, description, status)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name.trim(), description.trim(), status]
        );

        res.status(201).json({
            message: "Project created successfully!",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
});
// 3. GET API - Retrieve all projects

app.get("/api/projects", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT * FROM projects ORDER BY id ASC"
        );

        res.status(200).json({
            message: "Projects retrieved successfully!",
            data: result.rows
        });

    } catch (error) {
        next(error);
    }
});


/// PUT API - Update an existing project
app.put("/api/projects/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, status } = req.body;

        // 1. Validate project ID
        if (!/^[1-9]\d*$/.test(id)) {
            const error = new Error("Invalid project ID");
            error.status = 400;
            throw error;
        }

        // 2. Validate project name
        if (!name || !name.trim()) {
            const error = new Error("Project name is required");
            error.status = 400;
            throw error;
        }

        // 3. Validate description
        if (!description || !description.trim()) {
            const error = new Error("Project description is required");
            error.status = 400;
            throw error;
        }

        // 4. Validate status
        const validStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!validStatuses.includes(status)) {
            const error = new Error("Invalid project status");
            error.status = 400;
            throw error;
        }

        // 5. Update PostgreSQL record
        const result = await pool.query(
            `UPDATE projects
             SET name = $1,
                 description = $2,
                 status = $3
             WHERE id = $4
             RETURNING *`,
            [name.trim(), description.trim(), status, id]
        );

        // 6. Check whether project exists
        if (result.rows.length === 0) {
            const error = new Error("Project not found");
            error.status = 404;
            throw error;
        }

        res.status(200).json({
            message: "Project updated successfully!",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
});





// 6. DELETE API - Delete a project

app.delete("/api/projects/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate project ID
        if (!/^[1-9]\d*$/.test(id)) {
            const error = new Error("Invalid project ID");
            error.status = 400;
            throw error;
        }

        const result = await pool.query(
            "DELETE FROM projects WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            const error = new Error("Project not found");
            error.status = 404;
            throw error;
        }

        res.status(200).json({
            message: "Project deleted successfully!",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
});


// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(err.status || 500).json({
        message: err.status
            ? err.message
            : "Internal Server Error"
    });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});