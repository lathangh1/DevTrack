

 require("dotenv").config();


 
const pool = require("./db");

async function testConnection() {
    try {
        const result = await pool.query(
            "SELECT current_database(), NOW()"
        );

        console.log("Database connected successfully!");
        console.log(result.rows);

    } catch (error) {
        console.error("Database connection failed:", error.message);

    } finally {
        await pool.end();
    }
}

testConnection();
