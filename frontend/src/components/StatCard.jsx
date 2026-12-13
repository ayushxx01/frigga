function StatCard({ label, value, icon }) {
  const displayValue =
    typeof value === 'number' ? value.toLocaleString() : value

  return (
    <article className="stat-card">
      <div className="stat-card__icon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <p className="stat-card__value">{displayValue}</p>
        <p className="stat-card__label">{label}</p>
      </div>
    </article>
  )
}

export default StatCard
