import { useState, useEffect } from 'react';
import schoolService from '../../services/schoolService';

const StudentsList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteMsg, setDeleteMsg] = useState({ type: '', text: '' });

  useEffect(() => { loadStudents(); }, []);

  const loadStudents = async () => {
    try {
      const response = await schoolService.getStudentsList();
      setStudents(response.data);
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Remove "${student.full_name}" (${student.student_id})?\n\n` +
      `This will delete their account and registration.\n` +
      `Only allowed if no academic data has been submitted yet.`
    );
    if (!confirmed) return;

    setDeleteMsg({ type: '', text: '' });
    try {
      await schoolService.deleteStudent(student.id);
      setDeleteMsg({ type: 'success', text: `"${student.full_name}" has been removed successfully.` });
      loadStudents();
    } catch (error) {
      setDeleteMsg({
        type: 'error',
        text: error.response?.data?.message || 'Failed to remove student.'
      });
    }
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.program?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Students List</h2>

      {deleteMsg.text && (
        <div className={`alert alert-${deleteMsg.type}`} style={{ marginBottom: 16 }}>
          {deleteMsg.text}
        </div>
      )}

      {/* Info about revert */}
      <div style={{
        background: '#e3f2fd', border: '1px solid #90caf9',
        borderRadius: 8, padding: '10px 16px', marginBottom: 16, fontSize: 13, color: '#1565c0'
      }}>
        ℹ️ You can remove a student registration only if <strong>no academic data has been submitted</strong> for them yet.
        Once data is submitted, contact the admin to make changes.
      </div>

      {/* Search */}
      <div style={{ marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Search by name, student ID, or program..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none', fontFamily: 'inherit'
          }}
        />
      </div>

      {filteredStudents.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
          <p style={{ fontSize: 16 }}>
            {searchTerm ? `No students match "${searchTerm}"` : 'No students registered yet.'}
          </p>
          {!searchTerm && (
            <p style={{ fontSize: 13, marginTop: 8 }}>
              Go to <strong>Register Student</strong> in the sidebar to add your first student.
            </p>
          )}
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Program</th>
              <th>Level</th>
              <th>Status</th>
              <th>Enrolled</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{student.student_id}</td>
                <td style={{ fontWeight: 600 }}>{student.full_name}</td>
                <td>{student.email}</td>
                <td>{student.program}</td>
                <td>{student.level}</td>
                <td>
                  <span className={`badge badge-${student.status === 'ACTIVE' ? 'success' : 'warning'}`}>
                    {student.status}
                  </span>
                </td>
                <td>{new Date(student.enrollment_date).toLocaleDateString()}</td>
                <td>
                  <button
                    onClick={() => handleDelete(student)}
                    className="btn btn-danger"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    title="Remove student registration (only if no submissions exist)"
                  >
                    🗑 Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default StudentsList;
