import express from "express"
import dotenv from "dotenv"
// import { connectDB } from "./config/db.js"
import pool from "./config/db.js"
import authRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser"
dotenv.config()
const app = express()
const port = process.env.PORT
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRouter)


app.listen(port,()=> {

    console.log("server is running on port 3000");
    
})


