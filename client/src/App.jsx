import { useState, useEffect } from 'react'
import MovieList from './components/MovieList'
import AddMovieForm from './components/AddMovieForm'
import './App.css'

function App() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchMovies = async () => {
    try {
      const res = await fetch('/api/items')
      if (!res.ok) throw new Error('Réponse serveur invalide')
      const data = await res.json()
      setMovies(data)
    } catch (err) {
      setError('Erreur lors du chargement des films.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMovies()
  }, [])

  const addMovie = async (movie) => {
    setError(null)
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movie)
      })
      if (!res.ok) throw new Error('Erreur lors de la création')
      const newMovie = await res.json()
      setMovies(prev => [newMovie, ...prev])
    } catch (err) {
      setError("Erreur lors de l'ajout du film.")
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Gestion de Films</h1>
        <p className="subtitle">Ajoutez et consultez votre collection</p>
      </header>

      <main>
        <section className="form-section">
          <h2>Ajouter un film</h2>
          <AddMovieForm onAdd={addMovie} />
        </section>

        {error && <p className="error-msg">{error}</p>}

        <section className="list-section">
          <h2>Films enregistrés</h2>
          {loading ? (
            <p className="loading">Chargement...</p>
          ) : (
            <MovieList movies={movies} />
          )}
        </section>
      </main>
    </div>
  )
}

export default App
