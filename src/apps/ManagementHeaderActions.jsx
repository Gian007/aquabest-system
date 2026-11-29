import { FiBell } from 'react-icons/fi';

// Clean, focused management header actions (attendance/break timers removed per business scope).
export default function ManagementHeaderActions({ name, roleLabel, unreadCount = 0, onNotifications }) {
  return (
    <div className="mgmt-header-actions">
      <div className="mgmt-role-chip" aria-label={`Signed in as ${roleLabel || name}`}>
        <span className="mgmt-role-dot" aria-hidden="true" />
        <span className="mgmt-role-chip-label">{roleLabel || name}</span>
      </div>
      <button
        type="button"
        className="mgmt-icobtn"
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        title="Notifications"
        onClick={onNotifications}
      >
        <FiBell />
        {unreadCount > 0 && <span className="mgmt-icobtn-badge" aria-hidden="true">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>
    </div>
  );
}
