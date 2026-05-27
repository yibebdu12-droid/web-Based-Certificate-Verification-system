// Programs by institution type — used across Register, Submit, and Issue Certificate

export const PROGRAMS_BY_TYPE = {
  UNIVERSITY: [
    // Engineering
    'Computer Science', 'Software Engineering', 'Information Technology',
    'Information Systems', 'Electrical Engineering', 'Electronics Engineering',
    'Mechanical Engineering', 'Civil Engineering', 'Chemical Engineering',
    'Industrial Engineering', 'Architecture', 'Urban Planning',
    // Health
    'Medicine (MD)', 'Nursing', 'Pharmacy', 'Public Health', 'Medical Laboratory',
    'Physiotherapy', 'Midwifery', 'Dentistry', 'Veterinary Medicine',
    // Business
    'Business Administration', 'Accounting', 'Economics', 'Management',
    'Marketing', 'Finance', 'Banking and Finance', 'Logistics and Supply Chain',
    // Social Sciences
    'Law', 'Political Science', 'Sociology', 'Psychology', 'Social Work',
    'Journalism', 'Communication', 'International Relations',
    // Natural Sciences
    'Biology', 'Chemistry', 'Physics', 'Mathematics', 'Statistics',
    'Environmental Science', 'Geology', 'Biotechnology',
    // Humanities
    'English Language', 'Amharic Language', 'History', 'Geography',
    'Philosophy', 'Linguistics', 'Literature',
    // Agriculture
    'Agriculture', 'Agronomy', 'Animal Science', 'Horticulture',
    'Forestry', 'Natural Resource Management', 'Food Science',
    // Education
    'Education', 'Curriculum and Instruction', 'Educational Leadership',
    'Special Needs Education',
  ],

  COLLEGE: [
    // Business & IT
    'Business Administration', 'Accounting', 'Management', 'Marketing',
    'Computer Science', 'Information Technology', 'Secretarial Science',
    'Banking and Finance', 'Cooperative Studies',
    // Health
    'Nursing', 'Medical Laboratory', 'Pharmacy', 'Health Extension',
    'Environmental Health', 'Midwifery',
    // Education
    'Primary Education', 'Early Childhood Education', 'Special Needs Education',
    // Engineering
    'Electrical Technology', 'Civil Technology', 'Mechanical Technology',
    // Social
    'Social Work', 'Journalism', 'Law',
    // Agriculture
    'Agriculture', 'Animal Science', 'Horticulture',
  ],

  TECHNICAL: [
    // Construction
    'Building Construction', 'Masonry', 'Carpentry and Joinery',
    'Plumbing and Pipe Fitting', 'Painting and Decoration',
    'Ceramics and Tile Laying', 'Reinforced Concrete Work',
    // Electrical
    'Electrical Installation', 'Electronics Servicing',
    'Industrial Electricity', 'Solar Energy Technology',
    // Metal & Automotive
    'Welding and Fabrication', 'Metal Work', 'Automotive Technology',
    'Auto Body Repair', 'Heavy Equipment Operation',
    // Textile & Garment
    'Garment Manufacturing', 'Textile Technology', 'Weaving',
    'Leather Technology', 'Shoe Making',
    // ICT
    'Computer Hardware Servicing', 'Computer Networking',
    'ICT Support', 'Data Entry and Processing',
    // Food & Agriculture
    'Food and Beverage Service', 'Baking and Pastry', 'Food Processing',
    'Crop Production', 'Animal Husbandry', 'Irrigation Technology',
    // Health
    'Community Health', 'Pharmacy Assistance', 'Medical Equipment Maintenance',
    // Beauty & Service
    'Beauty and Cosmetology', 'Hairdressing', 'Hotel and Tourism',
    'Catering and Hotel Service',
    // Wood & Furniture
    'Furniture Making', 'Wood Work Technology',
  ],

  SECONDARY: [
    // Secondary school uses subjects, not programs
    'General Education (Grade 9)', 'General Education (Grade 10)',
    'Natural Science Stream (Grade 11)', 'Natural Science Stream (Grade 12)',
    'Social Science Stream (Grade 11)', 'Social Science Stream (Grade 12)',
  ],
};

// Certificate types by institution type
export const CERT_TYPES_BY_TYPE = {
  UNIVERSITY: [
    { value: 'DEGREE',      label: 'Degree Certificate (BSc / BA / BEd)' },
    { value: 'DIPLOMA',     label: 'Diploma Certificate' },
    { value: 'TRANSCRIPT',  label: 'Academic Transcript' },
  ],
  COLLEGE: [
    { value: 'DIPLOMA',     label: 'Diploma Certificate' },
    { value: 'CERTIFICATE', label: 'Certificate of Completion' },
    { value: 'DEGREE',      label: 'Degree Certificate' },
    { value: 'TRANSCRIPT',  label: 'Academic Transcript' },
  ],
  TECHNICAL: [
    { value: 'CERTIFICATE', label: 'TVET Competency Certificate' },
    { value: 'DIPLOMA',     label: 'TVET Diploma' },
    { value: 'TRANSCRIPT',  label: 'Assessment Record' },
  ],
  SECONDARY: [
    { value: 'CERTIFICATE', label: 'School Leaving Certificate' },
    { value: 'TRANSCRIPT',  label: 'Academic Transcript' },
  ],
};

// Default certificate type per institution type
export const DEFAULT_CERT_TYPE = {
  UNIVERSITY: 'DEGREE',
  COLLEGE:    'DIPLOMA',
  TECHNICAL:  'CERTIFICATE',
  SECONDARY:  'CERTIFICATE',
};
