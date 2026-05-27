import { useState, useEffect } from 'react';
import schoolService from '../../services/schoolService';

const SECONDARY_SUBJECTS = [
  'Mathematics', 'English', 'Amharic', 'Physics', 'Chemistry',
  'Biology', 'History', 'Geography', 'Civics', 'Physical Education'
];

const TVET_RESULTS = ['Competent', 'Not Yet Competent'];

const YEAR_OPTIONS = [
  '1st Year', '2nd Year', '3rd Year', '4th Year',
  '5th Year', '6th Year', '7th Year'
];

// Secondary level options — no year selection needed (uses subject scores)
const SECONDARY_LEVEL_OPTIONS = [
  'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'
];

const EMPTY_SECONDARY_SCORES = () =>
  SECONDARY_SUBJECTS.reduce((acc, s) => ({ ...acc, [s]: '' }), {});

const SubmitAcademicData = () => {
  const [institution, setInstitution] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [file, setFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [common, setCommon] = useState({
    student_id: '', academic_year: '', semester: '', program: '', level: ''
  });
  const [uniData, setUniData] = useState({ gpa: '', total_credits: '' });
  const [secScores, setSecScores] = useState(EMPTY_SECONDARY_SCORES());
  const [tvetData, setTvetData] = useState({
    competency_unit: '', result: 'Competent', assessor_name: ''
  });

  useEffect(() => {
    Promise.all([
      schoolService.getInstitutionInfo(),
      schoolService.getStudentsList()
    ]).then(([instRes, studRes]) => {
      setInstitution(instRes.data);
      setStudents(studRes.data || []);
    }).catch(console.error);
  }, []);

  const instType = institution?.type || 'UNIVERSITY';

  // When student is selected, auto-fill program from their registration
  const handleStudentSelect = (e) => {
    const id = e.target.value;
    const student = students.find(s => String(s.id) === String(id));
    setSelectedStudent(student || null);
    setCommon(c => ({
      ...c,
      student_id: id,
      program: student?.program || '',
      level: student?.level || ''
    }));
    setFieldErrors(fe => ({ ...fe, student_id: '' }));
  };

  const setC = (f, v) => {
    setCommon(c => ({ ...c, [f]: v }));
    setFieldErrors(fe => ({ ...fe, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!common.student_id) e.student_id = 'Please select a student';
    if (!common.academic_year.trim()) e.academic_year = 'Academic year is required';
    else if (!/^\d{4}(-\d{4})?$/.test(common.academic_year))
      e.academic_year = 'Enter a year like 2023 or 2023-2024';
    if (!common.program.trim()) e.program = 'Program is required';
    if (!common.level.trim()) e.level = 'Level is required';
    if ((instType === 'UNIVERSITY' || instType === 'COLLEGE') && uniData.gpa) {
      const g = parseFloat(uniData.gpa);
      if (isNaN(g) || g < 1 || g > 4)
        e.gpa = 'GPA must be between 1.00 and 4.00';
    }
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildSubjectsData = () => {
    if (instType === 'SECONDARY')
      return SECONDARY_SUBJECTS.map(s => ({ subject: s, score: Number(secScores[s]) || 0, max: 100 }));
    if (instType === 'TECHNICAL')
      return [{ competency_unit: tvetData.competency_unit, result: tvetData.result, assessor: tvetData.assessor_name }];
    return [];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const data = new FormData();
      data.append('student_id', common.student_id);
      data.append('academic_year', common.academic_year);
      data.append('semester', common.semester);
      data.append('program', common.program);
      data.append('level', common.level);
      if (instType === 'UNIVERSITY' || instType === 'COLLEGE') {
        if (uniData.gpa) data.append('gpa', uniData.gpa);
        if (uniData.total_credits) data.append('total_credits', uniData.total_credits);
      }
      data.append('subjects_data', JSON.stringify(buildSubjectsData()));
      if (file) data.append('document', file);

      const response = await schoolService.submitAcademicData(data);
      if (response.success) {
        setMessage({ type: 'success', text: 'Academic data submitted successfully' });
        setCommon({ student_id: '', academic_year: '', semester: '', program: '', level: '' });
        setUniData({ gpa: '', total_credits: '' });
        setSecScores(EMPTY_SECONDARY_SCORES());
        setTvetData({ competency_unit: '', result: 'Competent', assessor_name: '' });
        setSelectedStudent(null);
        setFile(null);
        setFieldErrors({});
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit academic data' });
    } finally {
      setLoading(false);
    }
  };

  const err = (f) => fieldErrors[f]
    ? <small style={{ color: 'red', display: 'block', marginTop: 3 }}>{fieldErrors[f]}</small>
    : null;

  return (
    <div className="container">
      <h2>Submit Academic Data</h2>
      {institution && (
        <p style={{ color: '#1a237e', fontWeight: 600, marginBottom: 12 }}>
          🏫 {institution.name} — {institution.type}
        </p>
      )}

      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

            {/* Student select */}
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Student *</label>
              <select value={common.student_id} onChange={handleStudentSelect} required>
                <option value="">-- Select Student --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.student_id} — {s.full_name}</option>
                ))}
              </select>
              {err('student_id')}
              {selectedStudent && (
                <small style={{ color: '#1a237e', marginTop: 4, display: 'block' }}>
                  Program auto-filled: <strong>{selectedStudent.program}</strong>
                </small>
              )}
            </div>

            {/* Academic year — numbers only, single year or range */}
            <div className="form-group">
              <label>Academic Year * <small style={{ color: '#888', fontWeight: 400 }}>(e.g. 2023 or 2023-2024)</small></label>
              <input
                type="text"
                value={common.academic_year}
                placeholder="2023 or 2023-2024"
                maxLength={9}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d-]/g, '');
                  setC('academic_year', val);
                }}
              />
              {err('academic_year')}
            </div>

            {/* Semester */}
            <div className="form-group">
              <label>Semester</label>
              <select value={common.semester} onChange={(e) => setC('semester', e.target.value)}>
                <option value="">-- Select --</option>
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
                <option value="Annual">Annual</option>
              </select>
            </div>

            {/* Program — auto-filled from student */}
            <div className="form-group">
              <label>Program *</label>
              <input type="text" value={common.program} placeholder="Auto-filled from student"
                onChange={(e) => setC('program', e.target.value)} />
              {err('program')}
            </div>

            {/* Level — year dropdown, or grade for secondary */}
            <div className="form-group">
              <label>Level / Year *</label>
              {instType === 'SECONDARY' ? (
                <select value={common.level} onChange={(e) => setC('level', e.target.value)} required>
                  <option value="">-- Select Grade --</option>
                  {SECONDARY_LEVEL_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              ) : (
                <select value={common.level} onChange={(e) => setC('level', e.target.value)} required>
                  <option value="">-- Select Year --</option>
                  {YEAR_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              )}
              {err('level')}
            </div>
          </div>

          {/* UNIVERSITY / COLLEGE */}
          {(instType === 'UNIVERSITY' || instType === 'COLLEGE') && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ color: '#1a237e', marginBottom: 12 }}>
                {instType === 'UNIVERSITY' ? '🎓 University Academic Results' : '🏫 College Academic Results'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>GPA <small style={{ color: '#888' }}>(1.00 – 4.00)</small></label>
                  <input
                    type="number" step="0.01" min="1" max="4"
                    value={uniData.gpa} placeholder="e.g. 3.75"
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === '' || (parseFloat(v) >= 1 && parseFloat(v) <= 4))
                        setUniData(u => ({ ...u, gpa: v }));
                    }}
                  />
                  {err('gpa')}
                </div>
                <div className="form-group">
                  <label>Total Credit Hours</label>
                  <input type="number" min="0" value={uniData.total_credits} placeholder="e.g. 120"
                    onChange={(e) => setUniData(u => ({ ...u, total_credits: e.target.value }))} />
                </div>
              </div>
            </div>
          )}

          {/* SECONDARY */}
          {instType === 'SECONDARY' && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ color: '#1a237e', marginBottom: 12 }}>📝 Subject Scores (out of 100)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {SECONDARY_SUBJECTS.map(subject => (
                  <div className="form-group" key={subject}>
                    <label>{subject}</label>
                    <input type="number" min="0" max="100"
                      value={secScores[subject]} placeholder="0 – 100"
                      onChange={(e) => {
                        const val = e.target.value === '' ? '' : Math.min(100, Math.max(0, Number(e.target.value)));
                        setSecScores(s => ({ ...s, [subject]: val }));
                      }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TECHNICAL */}
          {instType === 'TECHNICAL' && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ color: '#1a237e', marginBottom: 12 }}>🔧 TVET Competency Assessment</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Competency Unit *</label>
                  <input type="text" value={tvetData.competency_unit}
                    placeholder="e.g. Welding Level 2 Unit 3"
                    onChange={(e) => setTvetData(t => ({ ...t, competency_unit: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Assessment Result *</label>
                  <select value={tvetData.result}
                    onChange={(e) => setTvetData(t => ({ ...t, result: e.target.value }))}>
                    {TVET_RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Assessor Name</label>
                  <input type="text" value={tvetData.assessor_name} placeholder="Name of assessor"
                    onChange={(e) => setTvetData(t => ({ ...t, assessor_name: e.target.value }))} />
                </div>
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginTop: 20 }}>
            <label>Supporting Document (Optional)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Academic Data'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubmitAcademicData;
