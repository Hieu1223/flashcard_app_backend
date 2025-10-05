require('dotenv').config()
const postgres = require('postgres')

const connectionString = process.env.DATABASE_URL
const db = postgres(connectionString) 


module.exports = db
