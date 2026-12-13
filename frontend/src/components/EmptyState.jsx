function EmptyState({ title, description, icon, children }) {
  return (
    <div className="empty-state">
      {icon && (
        <div className="empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__text">{description}</p>
      {children}
    </div>
  )
}

export default EmptyState
