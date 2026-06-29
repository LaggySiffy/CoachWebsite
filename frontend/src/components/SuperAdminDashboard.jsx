import React, { useState, useEffect } from 'react';

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState('sports'); // 'sports' or 'gyms'
  const [sports, setSports] = useState([]);
  const [gyms, setGyms] = useState([]);
  
  // Form States
  const [newSportName, setNewSportName] = useState('');
  const [newSportDescription, setNewSportDescription] = useState('');
  
  // Feedback States
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Grab token from local storage (Assumes you save it as 'token' on login)
  const token = localStorage.getItem('token'); 

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // Fetch data on load or tab switch
  useEffect(() => {
    setError('');
    setSuccess('');
    if (activeTab === 'sports') {
      fetchSports();
    } else if (activeTab === 'gyms') {
      fetchGyms();
    }
  }, [activeTab]);

  // 1. Fetch Global Sports Catalog
  const fetchSports = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/public/sports');
      const data = await res.json();
      if (res.ok) setSports(data.sports);
      else setError(data.error);
    } catch (err) {
      setError('Failed to connect to the backend server.');
    }
  };

  // 2. Fetch Gym Onboarding Applications
  const fetchGyms = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/admin/gyms/all', { headers });
      const data = await res.json();
      if (res.ok) setGyms(data.gyms);
      else setError(data.error || 'Unauthorized access.');
    } catch (err) {
      setError('Failed to fetch gym applications.');
    }
  };

  // 3. Add a New Sport
  const handleAddSport = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!newSportName) return setError('Sport name is required.');

    try {
      const res = await fetch('http://localhost:3000/api/admin/sports', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: newSportName, description: newSportDescription })
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(`Successfully added ${newSportName}!`);
        setNewSportName('');
        setNewSportDescription('');
        fetchSports(); // Refresh listing
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Something went wrong adding the sport.');
    }
  };

  // 4. Remove a Sport
  const handleDeleteSport = async (id, name) => {
    if (!window.confirm(`Are you sure you want to completely delete ${name}? This unlinks it from all academies.`)) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`http://localhost:3000/api/admin/sports/${id}`, {
        method: 'DELETE',
        headers
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(`Removed ${name} from the catalog.`);
        fetchSports();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to delete sport.');
    }
  };

  // 5. Approve or Deny an Academy Business Application
  const handleUpdateGymStatus = async (gymId, targetStatus) => {
    setError('');
    setSuccess('');

    try {
      const res = await fetch('http://localhost:3000/api/admin/gyms/update-status', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ gymId, targetStatus })
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(`Gym registration status marked as ${targetStatus}.`);
        fetchGyms();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to update gym application status.');
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>🇵🇭 Platform Super Admin Command Center</h1>
        <p>Manage the sports network ecosystem and verify incoming academy tenants.</p>
      </header>

      {/* Navigation Tabs */}
      <div style={styles.tabBar}>
        <button 
          style={{...styles.tabButton, ...(activeTab === 'sports' ? styles.activeTab : {})}} 
          onClick={() => setActiveTab('sports')}
        >
          🏆 Global Sports Catalog
        </button>
        <button 
          style={{...styles.tabButton, ...(activeTab === 'gyms' ? styles.activeTab : {})}} 
          onClick={() => setActiveTab('gyms')}
        >
          🏢 Gym Applications Review
        </button>
      </div>

      {/* Feedback Alerts */}
      {error && <div style={styles.errorAlert}>❌ {error}</div>}
      {success && <div style={styles.successAlert}>✅ {success}</div>}

      {/* --- TAB 1: SPORTS CATALOG WORKSPACE --- */}
      {activeTab === 'sports' && (
        <div style={styles.workspace}>
          <div style={styles.gridLayout}>
            
            {/* Form Column */}
            <div style={styles.card}>
              <h3>Add New Discipline</h3>
              <form onSubmit={handleAddSport} style={styles.form}>
                <label style={styles.label}>Sport Name</label>
                <input 
                  type="text" 
                  placeholder="e.g., Archery, Arnis" 
                  value={newSportName}
                  onChange={(e) => setNewSportName(e.target.value)}
                  style={styles.input}
                />

                <label style={styles.label}>Description</label>
                <textarea 
                  placeholder="Provide an overview of this sport's core offerings..." 
                  value={newSportDescription}
                  onChange={(e) => setNewSportDescription(e.target.value)}
                  style={{...styles.input, height: '80px', resize: 'none'}}
                />

                <button type="submit" style={styles.primaryButton}>Inject into Catalog</button>
              </form>
            </div>

            {/* Catalog List Column */}
            <div style={styles.card}>
              <h3>Active Platform Disciplines ({sports.length})</h3>
              <div style={styles.scrollList}>
                {sports.map(sport => (
                  <div key={sport.id} style={styles.listItem}>
                    <div>
                      <strong>{sport.name}</strong>
                      <p style={styles.subtext}>{sport.description || 'No description provided.'}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteSport(sport.id, sport.name)} 
                      style={styles.dangerButton}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- TAB 2: GYM APPLICATIONS WORKSPACE --- */}
      {activeTab === 'gyms' && (
        <div style={styles.workspace}>
          <div style={styles.card}>
            <h3>Onboarding Applications</h3>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeadRow}>
                  <th>Academy Name</th>
                  <th>Owner Contact Details</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Administrative Security Actions</th>
                </tr>
              </thead>
              <tbody>
                {gyms.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#666' }}>No registry logs found.</td>
                  </tr>
                ) : (
                  gyms.map(gym => (
                    <tr key={gym.id} style={styles.tableRow}>
                      <td><strong>{gym.name}</strong></td>
                      <td>
                        <div>{gym.owner_first_name} {gym.owner_last_name}</div>
                        <span style={styles.subtext}>{gym.owner_email}</span>
                      </td>
                      <td>
                        <span style={{
                          ...styles.badge, 
                          backgroundColor: gym.status === 'approved' ? '#e6f4ea' : gym.status === 'pending' ? '#fef7e0' : '#fce8e6',
                          color: gym.status === 'approved' ? '#137333' : gym.status === 'pending' ? '#b06000' : '#c5221f'
                        }}>
                          {gym.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {gym.status === 'pending' && (
                          <>
                            <button onClick={() => handleUpdateGymStatus(gym.id, 'approved')} style={styles.actionApproveBtn}>Approve Academy</button>
                            <button onClick={() => handleUpdateGymStatus(gym.id, 'denied')} style={styles.actionDenyBtn}>Deny</button>
                          </>
                        )}
                        {gym.status === 'approved' && (
                          <button onClick={() => handleUpdateGymStatus(gym.id, 'denied')} style={styles.actionDenyBtn}>Suspend Access</button>
                        )}
                        {gym.status === 'denied' && (
                          <button onClick={() => handleUpdateGymStatus(gym.id, 'approved')} style={styles.actionApproveBtn}>Re-Activate</button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Minimalist, Clean Inline Styles for Zero-Dependency Integration
const styles = {
  container: { padding: '30px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9fb', minHeight: '100vh', color: '#333' },
  header: { marginBottom: '30px' },
  tabBar: { display: 'flex', gap: '10px', borderBottom: '2px solid #e0e0e0', marginBottom: '20px' },
  tabButton: { padding: '12px 20px', fontSize: '15px', border: 'none', background: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold' },
  activeTab: { color: '#0070f3', borderBottom: '3px solid #0070f3' },
  workspace: { animation: 'fadeIn 0.2s ease-in-out' },
  gridLayout: { display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px' },
  card: { backgroundColor: '#fff', border: '1px solid #e1e4e8', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '15px' },
  label: { fontSize: '13px', fontWeight: 'bold', color: '#555' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px', width: '100%', boxSizing: 'border-box' },
  primaryButton: { backgroundColor: '#0070f3', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
  scrollList: { maxHeight: '350px', overflowY: 'auto', marginTop: '15px', paddingRight: '5px' },
  listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderBottom: '1px solid #eee' },
  subtext: { fontSize: '12px', color: '#777', margin: '4px 0 0 0' },
  dangerButton: { backgroundColor: '#fff', color: '#ff3333', border: '1px solid #ff3333', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  errorAlert: { padding: '12px', backgroundColor: '#fce8e6', color: '#c5221f', borderRadius: '6px', marginBottom: '20px', fontSize: '14px' },
  successAlert: { padding: '12px', backgroundColor: '#e6f4ea', color: '#137333', borderRadius: '6px', marginBottom: '20px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '15px' },
  tableHeadRow: { borderBottom: '2px solid #eee', textAlign: 'left', color: '#666', fontSize: '14px' },
  tableRow: { borderBottom: '1px solid #eee', fontSize: '14px' },
  badge: { padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' },
  actionApproveBtn: { backgroundColor: '#137333', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '6px', fontSize: '12px' },
  actionDenyBtn: { backgroundColor: '#fce8e6', color: '#c5221f', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }
};