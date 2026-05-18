require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const moviesRouter = require('./routes/movies')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API fonctionnelle' })
})

app.use('/api/items', moviesRouter)

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('Connecté à MongoDB')
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`API démarrée sur le port ${PORT}`)
    })
  })
  .catch((err) => {
    console.error('Erreur de connexion MongoDB :', err.message)
    process.exit(1)
  })
