import './MovieList.css'

function MovieList({ movies }) {
  if (movies.length === 0) {
    return <p className="empty-msg">Aucun film enregistré pour l'instant.</p>
  }

  return (
    <ul className="movie-list">
      {movies.map((movie) => (
        <li key={movie._id} className="movie-item">
          <span className="movie-title">{movie.title}</span>
          {movie.director && (
            <span className="movie-meta"> — {movie.director}</span>
          )}
          {movie.year && (
            <span className="movie-year"> ({movie.year})</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export default MovieList
