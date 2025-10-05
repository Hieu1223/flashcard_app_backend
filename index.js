require('dotenv').config()
const express = require('express')
const collectionRoutes = require('./routes/flashcard_service/collections.js')
const cardRoutes = require('./routes/flashcard_service/cards.js')
const templateRoutes = require('./routes/flashcard_service/template.js')
const { errorHandler } = require('./error_handler.js')


const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const cors = require('cors');
app.use(cors({
  origin: '*', // or your frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));


app.get('/', (req, res) => {
  res.send('API Gateway is running!')
})

app.use('/collections', collectionRoutes)
app.use('/cards', cardRoutes)
app.use('/templates', templateRoutes)

app.use(errorHandler)

const PORT = process.env.PORT
app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`)
})
