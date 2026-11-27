const http = require("http");
const pool = require("./db");

const server = http.createServer(async (req, res) => {

    // POST: Create a new user
    if (req.url === "/users" && req.method === "POST") {

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", async () => {

            try {
                const { name, email } = JSON.parse(body);

                if (!name || !email) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        error: "Name and email are required"
                    }));
                }

                const result = await pool.query(
                    "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
                    [name, email]
                );

                res.writeHead(201, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify(result.rows[0]));

            } catch (error) {
                console.error("Error:", error.message);

                const statusCode = error instanceof SyntaxError ? 400 : 500;

                res.writeHead(statusCode, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    error: statusCode === 400
                        ? "Invalid JSON"
                        : "Failed to create user"
                }));
            }

        });

        return;
    }

// PUT: Update an existing user
if (req.url.match(/^\/users\/\d+$/) && req.method === "PUT") {

    let body = "";

    req.on("data", chunk => {
        body += chunk.toString();
    });

    req.on("end", async () => {

        try {
            const id = Number(req.url.split("/")[2]);
            const { name, email } = JSON.parse(body);

            if (!name || !email) {
                res.writeHead(400, {
                    "Content-Type": "application/json"
                });

                return res.end(JSON.stringify({
                    error: "Name and email are required"
                }));
            }

            const result = await pool.query(
                "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *",
                [name, email, id]
            );

            if (result.rows.length === 0) {
                res.writeHead(404, {
                    "Content-Type": "application/json"
                });

                return res.end(JSON.stringify({
                    error: "User not found"
                }));
            }

            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify(result.rows[0]));

        } catch (error) {
            console.error("Update error:", error.message);

            const statusCode = error instanceof SyntaxError ? 400 : 500;

            res.writeHead(statusCode, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                error: statusCode === 400
                    ? "Invalid JSON"
                    : "Failed to update user"
            }));
        }

    });

    return;
}

    // DELETE: Remove a user by ID
    if (req.url.match(/^\/users\/\d+$/) && req.method === "DELETE") {

        try {
            const id = Number(req.url.split("/")[2]);

            const result = await pool.query(
                "DELETE FROM users WHERE id = $1 RETURNING *",
                [id]
            );

            if (result.rows.length === 0) {
                res.writeHead(404, {
                    "Content-Type": "application/json"
                });

                return res.end(JSON.stringify({
                    error: "User not found"
                }));
            }

            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                message: "User deleted successfully",
                user: result.rows[0]
            }));

        } catch (error) {
            console.error("Delete error:", error.message);

            res.writeHead(500, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                error: "Failed to delete user"
            }));
        }

        return;
    }

    // GET: Retrieve all users
    if (req.url === "/users" && req.method === "GET") {

        try {
            const result = await pool.query("SELECT * FROM users");

            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify(result.rows));

        } catch (error) {
            console.error("Database error:", error.message);

            res.writeHead(500, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                error: "Failed to retrieve users"
            }));
        }

        return;
    }
// GET: Retrieve one user by ID
if (req.url.match(/^\/users\/\d+$/) && req.method === "GET") {

    try {
        const id = Number(req.url.split("/")[2]);

        const result = await pool.query(
            "SELECT * FROM users WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            res.writeHead(404, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                error: "User not found"
            }));
        }

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify(result.rows[0]));

    } catch (error) {
        console.error("Database error:", error.message);

        res.writeHead(500, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            error: "Failed to retrieve user"
        }));
    }

    return;
}
    // Any other route
    res.writeHead(404, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
        error: "Route not found"
    }));

});

server.listen(3000, "0.0.0.0", () => {
    console.log("Server running on port 3000");
});
