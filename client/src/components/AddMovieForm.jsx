import { useState } from 'react'
import './AddMovieForm.css'

function AddMovieForm({ onAdd }) {
  const [form, setForm] = useState({ title: '', director: '', year: '' })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return

    onAdd({
      title: form.title.trim(),
      director: form.director.trim() || undefined,
      year: form.year ? parseInt(form.year, 10) : undefined
    })

    setForm({ title: '', director: '', year: '' })
  }

  return (
    <form onSubmit={handleSubmit} className="add-form">
      <input
        type="text"
        name="title"
        placeholder="Titre *"
        value={form.title}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="director"
        placeholder="Réalisateur"
        value={form.director}
        onChange={handleChange}
      />
      <input
        type="number"
        name="year"
        placeholder="Année"
        min="1888"
        max="2099"
        value={form.year}
        onChange={handleChange}
      />
      <button type="submit">Ajouter</button>
    </form>
  )
}

export default AddMovieForm
