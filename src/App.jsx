
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('gunceTasks')

    if (!savedTasks) return []

    const parsedTasks = JSON.parse(savedTasks)

    return parsedTasks.map((item) =>
      typeof item === 'string'
        ? { text: item, completed: false }
        : item
    )
  })

  const [editIndex, setEditIndex] = useState(null)

  useEffect(() => {
    localStorage.setItem('gunceTasks', JSON.stringify(tasks))
  }, [tasks])

  function addTask(e) {
    e.preventDefault()

    if (task.trim() === '') return

    if (editIndex !== null) {
      const updatedTasks = [...tasks]
      updatedTasks[editIndex].text = task.trim()
      setTasks(updatedTasks)
      setEditIndex(null)
    } else {
      setTasks([
        ...tasks,
        { text: task.trim(), completed: false }
      ])
    }

    setTask('')
  }

  function editTask(index) {
    setTask(tasks[index].text)
    setEditIndex(index)
  }

  function deleteTask(index) {
    setTasks(tasks.filter((_, i) => i !== index))

    if (editIndex === index) {
      setEditIndex(null)
      setTask('')
    } else if (editIndex !== null && editIndex > index) {
      setEditIndex(editIndex - 1)
    }
  }

  function toggleTask(index) {
    const updatedTasks = [...tasks]

    updatedTasks[index] = {
      ...updatedTasks[index],
      completed: !updatedTasks[index].completed
    }

    setTasks(updatedTasks)
  }

  const completedCount = tasks.filter((item) => item.completed).length
  const pendingCount = tasks.length - completedCount

  const filteredTasks = tasks
    .map((item, index) => ({ ...item, originalIndex: index }))
    .filter((item) =>
      item.text.toLowerCase().includes(search.toLowerCase())
    )
    .filter((item) => {
      if (filter === 'completed') return item.completed
      if (filter === 'pending') return !item.completed
      return true
    })

  return (
    <div className="container">
      <h1>Günce</h1>
      <p>Planla, düzenle, tamamla!</p>

      <div className="task-stats">
        <div className="stat-card">
          <strong>{tasks.length}</strong>
          <span>Toplam Görev</span>
        </div>

        <div className="stat-card">
          <strong>{completedCount}</strong>
          <span>Tamamlanan</span>
        </div>

        <div className="stat-card">
          <strong>{pendingCount}</strong>
          <span>Bekleyen</span>
        </div>
      </div>

      <form className="task-area" onSubmit={addTask}>
        <input
          type="text"
          placeholder="Yeni görevini yaz..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />

        <button type="submit">
          {editIndex !== null ? 'Güncelle' : 'Görev Ekle'}
        </button>
      </form>

      <input
        className="search-input"
        type="text"
        placeholder="Görev ara..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filter-buttons">
        <button
          type="button"
          className={filter === 'all' ? 'active-filter' : ''}
          onClick={() => setFilter('all')}
        >
          Tümü
        </button>

        <button
          type="button"
          className={filter === 'pending' ? 'active-filter' : ''}
          onClick={() => setFilter('pending')}
        >
          Bekleyenler
        </button>

        <button
          type="button"
          className={filter === 'completed' ? 'active-filter' : ''}
          onClick={() => setFilter('completed')}
        >
          Tamamlananlar
        </button>
      </div>

      <ul>
        {filteredTasks.map((item) => (
          <li key={item.originalIndex}>
            <div className="task-info">
              <input
                className="task-checkbox"
                type="checkbox"
                checked={item.completed}
                onChange={() => toggleTask(item.originalIndex)}
              />

              <span className={item.completed ? 'completed' : ''}>
                {item.text}
              </span>
            </div>

            <div className="task-buttons">
              <button
                type="button"
                onClick={() => editTask(item.originalIndex)}
              >
                Düzenle
              </button>

              <button
                type="button"
                onClick={() => deleteTask(item.originalIndex)}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>

      {filteredTasks.length === 0 && (
        <p className="empty-message">Görev bulunamadı.</p>
      )}
    </div>
  )
}

export default App
