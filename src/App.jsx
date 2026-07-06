import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [clubs, setClubs] = useState([])
  const [search, setSearch] = useState('')
  const [era, setEra] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getClubs = async () => {
      const response = await fetch(
        'https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?l=English%20Premier%20League'
      )
      const data = await response.json()
      setClubs(data.teams || [])
      setLoading(false)
    }

    getClubs()
  }, [])

  const getEra = (year) => {
    if (year < 1880) {
      return 'Original clubs'
    }

    if (year < 1900) {
      return 'Victorian clubs'
    }

    return 'Modern clubs'
  }

  const filteredClubs = clubs.filter((club) => {
    const founded = Number(club.intFormedYear)
    const matchesSearch =
      club.strTeam.toLowerCase().includes(search.toLowerCase()) ||
      club.strLocation.toLowerCase().includes(search.toLowerCase()) ||
      club.strStadium.toLowerCase().includes(search.toLowerCase())
    const matchesEra = era === 'all' || getEra(founded) === era

    return matchesSearch && matchesEra
  })

  const capacities = clubs.map((club) => Number(club.intStadiumCapacity)).filter(Boolean)
  const averageCapacity = capacities.length
    ? Math.round(capacities.reduce((total, capacity) => total + capacity, 0) / capacities.length)
    : 0
  const oldestClub = [...clubs].sort(
    (firstClub, secondClub) => Number(firstClub.intFormedYear) - Number(secondClub.intFormedYear)
  )[0]
  const eras = [...new Set(clubs.map((club) => getEra(Number(club.intFormedYear))))]

  return (
    <main>
      <section className="header">
        <p>Premier League Club Finder</p>
        <h1>Soccer Club Dashboard</h1>
        <span>
          Explore club history, stadium size, and home cities from a public soccer API.
        </span>
      </section>

      <section className="stats">
        <article>
          <p>Total clubs</p>
          <h2>{clubs.length}</h2>
        </article>
        <article>
          <p>Average stadium capacity</p>
          <h2>{averageCapacity.toLocaleString()}</h2>
        </article>
        <article>
          <p>Oldest club</p>
          <h2>{oldestClub ? oldestClub.strTeam : '-'}</h2>
        </article>
      </section>

      <section className="controls">
        <input
          type="text"
          placeholder="Search by club, stadium, or location"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select value={era} onChange={(event) => setEra(event.target.value)}>
          <option value="all">All founding eras</option>
          {eras.map((clubEra) => (
            <option key={clubEra} value={clubEra}>
              {clubEra}
            </option>
          ))}
        </select>
      </section>

      <section className="list">
        <div className="listHead">
          <p>Club</p>
          <p>Founded</p>
          <p>Stadium</p>
          <p>Capacity</p>
          <p>Website</p>
        </div>

        {loading && <p className="message">Loading clubs...</p>}

        {!loading &&
          filteredClubs.map((club) => (
            <article className="club" key={club.idTeam}>
              <div className="clubName">
                <img src={club.strBadge} alt={`${club.strTeam} badge`} />
                <div>
                  <h3>{club.strTeam}</h3>
                  <p>{club.strLocation}</p>
                </div>
              </div>
              <p>{club.intFormedYear}</p>
              <p>{club.strStadium}</p>
              <p>{Number(club.intStadiumCapacity).toLocaleString()}</p>
              {club.strWebsite ? (
                <a href={`https://${club.strWebsite}`} target="_blank">
                  Visit
                </a>
              ) : (
                <p>No site</p>
              )}
            </article>
          ))}

        {!loading && filteredClubs.length === 0 && (
          <p className="message">No clubs match your filters.</p>
        )}
      </section>
    </main>
  )
}

export default App
