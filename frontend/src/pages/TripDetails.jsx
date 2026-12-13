import { useParams } from 'react-router-dom'

function TripDetails() {
  const { tripId } = useParams()

  return (
    <main className="page">
      <h1 className="page__title">Trip Details</h1>
      <p>Trip ID: {tripId}</p>
    </main>
  )
}

export default TripDetails
