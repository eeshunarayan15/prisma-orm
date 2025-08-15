// Import necessary packages
import express from "express";
import { PrismaClient } from "@prisma/client";
// Initialize Prisma Client
const prisma = new PrismaClient();
// Initialize Express app
const app = express();
const port = 3000;
// Middleware to parse JSON bodies from incoming requests
app.use(express.json());
// --- API Endpoints ---
/**
 * @route   POST /api/user
 * @desc    Create a new user
 * @access  Public
 *
 * @param   {string} username - The user's desired username.
 * @param   {string} email - The user's email address.
 * @param   {string} password - The user's password. (In a real app, you should hash this!)
 *
 * @example body:
 * {
 * "username": "johndoe",
 * "email": "john.doe@example.com",
 * "password": "securepassword123"
 * }
 */
app.post("/api/user", async (req, res) => {
    try {
        // Destructure the username, email, and password from the request body
        const { username, email, password } = req.body;
        // Basic validation to ensure all fields are present
        if (!username || !email || !password) {
            return res
                .status(400)
                .json({ error: "Username, email, and password are required." });
        }
        // Use Prisma Client to create a new user in the database
        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password, // IMPORTANT: In a production application, you MUST hash the password before saving it.
            },
        });
        // Send the newly created user object back as a JSON response
        res.status(201).json(newUser);
    }
    catch (error) {
        // Handle potential errors, such as a duplicate username or email
        console.error("Error creating user:", error);
        res.status(500).json({
            error: "An error occurred while creating the user. The email or username may already be taken.",
        });
    }
});
/**
 * @route   POST /api/todo
 * @desc    Create a new todo item for a specific user
 * @access  Public (in a real app, this would be protected)
 *
 * @param   {string} title - The title of the todo.
 * @param   {string} description - The description of the todo.
 * @param   {number} userId - The ID of the user who owns this todo.
 *
 * @example body:
 * {
 * "title": "Finish Prisma project",
 * "description": "Create the API endpoints for the todo app.",
 * "userId": 1
 * }
 */
app.post("/api/todo", async (req, res) => {
    try {
        // Destructure the title, description, and userId from the request body
        const { title, description, userId } = req.body;
        // Basic validation
        if (!title || !userId) {
            return res.status(400).json({ error: "Title and userId are required." });
        }
        // Use Prisma Client to create a new todo
        // The `done` field will default to `false` if not provided,
        // as it's not required in the schema to have a default value.
        // We explicitly set it here for clarity.
        const newTodo = await prisma.todo.create({
            data: {
                title,
                description: description || "", // Use description if provided, otherwise empty string
                done: false, // New todos are not done by default
                userId, // Link the todo to the user
            },
        });
        // Send the newly created todo object back as a JSON response
        res.status(201).json(newTodo);
    }
    catch (error) {
        // Handle potential errors, such as the userId not existing
        console.error("Error creating todo:", error);
        res.status(500).json({
            error: "An error occurred while creating the todo. Make sure the userId is valid.",
        });
    }
});
/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Public
 */
app.get("/api/users", async (req, res) => {
    try {
        // Use Prisma Client to find all users in the database
        const users = await prisma.user.findMany({
            // You can include related data, like todos for each user
            include: {
                todos: true,
            },
        });
        // Send the array of users back as a JSON response
        res.status(200).json(users);
    }
    catch (error) {
        // Handle potential errors
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "An error occurred while fetching users." });
    }
});
/**
 * @route   POST /api/todo
 * @desc    Create a new todo item for a specific user
 * @access  Public (in a real app, this would be protected)
 *
 * @param   {string} title - The title of the todo.
 * @param   {string} description - The description of the todo.
 * @param   {number} userId - The ID of the user who owns this todo.
 *
 * @example body:
 * {
 * "title": "Finish Prisma project",
 * "description": "Create the API endpoints for the todo app.",
 * "userId": 1
 * }
 */
app.post("/api/todo", async (req, res) => {
    try {
        // Destructure the title, description, and userId from the request body
        const { title, description, userId } = req.body;
        // Basic validation
        if (!title || !userId) {
            return res.status(400).json({ error: "Title and userId are required." });
        }
        // Use Prisma Client to create a new todo
        const newTodo = await prisma.todo.create({
            data: {
                title,
                description: description || "", // Use description if provided, otherwise empty string
                done: false, // New todos are not done by default
                userId, // Link the todo to the user
            },
        });
        // Send the newly created todo object back as a JSON response
        res.status(201).json(newTodo);
    }
    catch (error) {
        // Handle potential errors, such as the userId not existing
        console.error("Error creating todo:", error);
        res
            .status(500)
            .json({
            error: "An error occurred while creating the todo. Make sure the userId is valid.",
        });
    }
});
/**
 * @route   GET /api/todos
 * @desc    Get all todos
 * @access  Public
 */
app.get("/api/todos", async (req, res) => {
    try {
        // Use Prisma Client to find all todos in the database
        const todos = await prisma.todo.findMany();
        // Send the array of todos back as a JSON response
        res.status(200).json(todos);
    }
    catch (error) {
        // Handle potential errors
        console.error("Error fetching todos:", error);
        res.status(500).json({ error: "An error occurred while fetching todos." });
    }
});
// Option 1: Get a specific todo by its ID
app.get("/api/todos/:id", async (req, res) => {
    try {
        const todoId = parseInt(req.params.id);
        // Validate that the ID is a valid number
        if (isNaN(todoId)) {
            return res.status(400).json({ error: "Invalid todo ID" });
        }
        const todo = await prisma.todo.findUnique({
            where: {
                id: todoId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        email: true
                    }
                }
            }
        });
        if (!todo) {
            return res.status(404).json({ error: "Todo not found" });
        }
        res.json(todo);
    }
    catch (error) {
        console.error("Error fetching todo:", error);
        res.status(500).json({ error: "An error occurred while fetching the todo" });
    }
});
// Option 2: Get all todos for a specific user (if that's what you intended)
app.get("/api/users/:id/todos", async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (isNaN(userId)) {
            return res.status(400).json({ error: "Invalid user ID" });
        }
        const user = await prisma.user.findUnique({
            where: {
                id: userId,
            },
            select: {
                id: true,
                username: true,
                todos: true,
            },
        });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(user);
    }
    catch (error) {
        console.error("Error fetching user todos:", error);
        res.status(500).json({ error: "An error occurred while fetching user todos" });
    }
});
// Start the server and listen for incoming requests
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
/*
To run this file:
1. Make sure you have Node.js and npm/yarn installed.
2. Install dependencies: `npm install express @prisma/client`
3. Make sure your `DATABASE_URL` is set in a `.env` file.
4. Run your Prisma migrations: `npx prisma migrate dev`
5. Start the server: `node your-file-name.js` (you might need to configure your project for ES Modules by adding `"type": "module"` to your package.json)
*/
//# sourceMappingURL=index.js.map