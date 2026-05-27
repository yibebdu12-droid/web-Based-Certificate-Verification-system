import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    // Navbar
    home: 'Home',
    aboutUs: 'About Us',
    verify: 'Verify',
    contact: 'Contact',
    login: 'Login',
    logout: 'Logout',
    selectLanguage: 'Language',

    // Home
    heroTitle: 'Academic & Certificate Verification System',
    heroSubtitle: 'A secure platform for managing and verifying academic records and certificates',
    verifyCertificate: 'Verify Certificate',
    forStudents: 'For Students',
    forStudentsDesc: 'View your academic status, download certificates, and request corrections.',
    forInstitutions: 'For Institutions',
    forInstitutionsDesc: 'Register students, submit academic data, and manage student records.',
    forVerifiers: 'For Verifiers',
    forVerifiersDesc: 'Verify the authenticity of academic certificates instantly.',
    forMinistry: 'For Ministry',
    forMinistryDesc: 'Review submissions, issue certificates, and manage the entire system.',

    // Contact
    contactUs: 'Contact Us',
    getInTouch: 'Get in Touch',
    contactDesc: "Have questions or need assistance? We're here to help. Reach out to us through any of the following channels:",
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    officeHours: 'Office Hours',
    sendMessage: 'Send Us a Message',
    name: 'Name',
    subject: 'Subject',
    message: 'Message',
    sendBtn: 'Send Message',
    sending: 'Sending...',
    messageSent: 'Thank you! Your message has been sent successfully.',
    messageError: 'Failed to send message. Please try again.',
    faq: 'Frequently Asked Questions',
    faq1q: 'How do I verify a certificate?',
    faq1a: 'Go to the "Verify Certificate" page and enter the certificate ID or scan the QR code. No login is required for verification.',
    faq2q: 'How do I request a correction?',
    faq2a: 'Students can login and navigate to "Request Correction" to submit correction requests for academic records or certificates.',
    faq3q: 'How long does certificate issuance take?',
    faq3a: 'Once academic data is approved by the Ministry, certificates are typically issued within 2-3 business days.',
    faq4q: 'Who can I contact for technical support?',
    faq4a: 'For technical issues, email support@moe.gov or call our support line.',

    // Sidebar — Admin
    sidebarDashboard: 'Dashboard',
    sidebarReviewSubmissions: 'Review Submissions',
    sidebarIssueCertificate: 'Issue Certificate',
    sidebarInstitutions: 'Manage Institutions',
    sidebarUsers: 'Manage Users',
    sidebarCorrections: 'Corrections',
    sidebarVerificationLogs: 'Verification Logs',
    sidebarReports: 'Reports',
    sidebarFeedback: 'Feedback & Comments',
    sidebarSettings: 'Settings',
    sidebarAdminPanel: 'Admin Panel',

    // Sidebar — Student
    sidebarMyProfile: 'My Profile',
    sidebarAcademicStatus: 'Academic Status',
    sidebarMyCertificates: 'My Certificates',
    sidebarRequestCorrection: 'Request Correction',
    sidebarCorrectionStatus: 'Correction Status',
    sidebarStudentPanel: 'Student Panel',

    // Sidebar — School
    sidebarRegisterStudent: 'Register Student',
    sidebarSubmitAcademic: 'Submit Academic Data',
    sidebarSubmissionStatus: 'Submission Status',
    sidebarStudentsList: 'Students List',
    sidebarSchoolPanel: 'Institution Panel',

    // Sidebar — Verifier
    sidebarVerifyCertificate: 'Verify Certificate',
    sidebarVerifierPanel: 'Verifier Panel',

    // Feedback page
    feedbackTitle: 'Feedback & Comments',
    feedbackFrom: 'From',
    feedbackNoMessages: 'No feedback messages yet.',
    feedbackRefresh: 'Refresh',
    feedbackSubject: 'Subject',
    feedbackDate: 'Date',
    feedbackLoading: 'Loading...',
  },

  am: {
    // Navbar
    home: 'መነሻ',
    aboutUs: 'ስለ እኛ',
    verify: 'ማረጋገጫ',
    contact: 'ያግኙን',
    login: 'ግባ',
    logout: 'ውጣ',
    selectLanguage: 'ቋንቋ',

    // Home
    heroTitle: 'የትምህርት እና የምስክር ወረቀት ማረጋገጫ ስርዓት',
    heroSubtitle: 'የትምህርት መዝገቦችን እና ምስክር ወረቀቶችን ለማስተዳደር እና ለማረጋገጥ ደህንነቱ የተጠበቀ መድረክ',
    verifyCertificate: 'ምስክር ወረቀት አረጋግጥ',
    forStudents: 'ለተማሪዎች',
    forStudentsDesc: 'የትምህርት ሁኔታዎን ይመልከቱ፣ ምስክር ወረቀቶችን ያውርዱ እና ማስተካከያ ይጠይቁ።',
    forInstitutions: 'ለተቋማት',
    forInstitutionsDesc: 'ተማሪዎችን ይመዝግቡ፣ የትምህርት ውሂብ ያስገቡ እና የተማሪ መዝገቦችን ያስተዳድሩ።',
    forVerifiers: 'ለአረጋጋጮች',
    forVerifiersDesc: 'የትምህርት ምስክር ወረቀቶችን ትክክለኛነት ወዲያውኑ ያረጋግጡ።',
    forMinistry: 'ለሚኒስቴሩ',
    forMinistryDesc: 'ማቅረቢያዎችን ይገምግሙ፣ ምስክር ወረቀቶችን ያወጡ እና ሙሉ ስርዓቱን ያስተዳድሩ።',

    // Contact
    contactUs: 'ያግኙን',
    getInTouch: 'ይደርሱን',
    contactDesc: 'ጥያቄዎች አሉዎት ወይም እርዳታ ይፈልጋሉ? እዚህ ነን። በሚከተሉት መንገዶች ያግኙን:',
    address: 'አድራሻ',
    phone: 'ስልክ',
    email: 'ኢሜይል',
    officeHours: 'የቢሮ ሰዓቶች',
    sendMessage: 'መልዕክት ይላኩ',
    name: 'ስም',
    subject: 'ርዕሰ ጉዳይ',
    message: 'መልዕክት',
    sendBtn: 'ላክ',
    sending: 'እየተላከ...',
    messageSent: 'አመሰግናለሁ! መልዕክትዎ በተሳካ ሁኔታ ተልኳል።',
    messageError: 'መልዕክቱን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
    faq: 'ተደጋጋሚ ጥያቄዎች',
    faq1q: 'ምስክር ወረቀት እንዴት ማረጋገጥ ይቻላል?',
    faq1a: '"ምስክር ወረቀት አረጋግጥ" ገጽ ይሂዱ እና የምስክር ወረቀት መታወቂያ ያስገቡ ወይም QR ኮዱን ይቃኙ። ለማረጋገጥ መግባት አያስፈልግም።',
    faq2q: 'ማስተካከያ እንዴት መጠየቅ ይቻላል?',
    faq2a: 'ተማሪዎች ገብተው "ማስተካከያ ጠይቅ" ወደሚለው ሄደው ለትምህርት መዝገቦች ወይም ምስክር ወረቀቶች ማስተካከያ ጥያቄ ማስገባት ይችላሉ።',
    faq3q: 'ምስክር ወረቀት ለማውጣት ምን ያህል ጊዜ ይወስዳል?',
    faq3a: 'የትምህርት ውሂቡ በሚኒስቴሩ ከጸደቀ በኋላ ምስክር ወረቀቶች በ2-3 የሥራ ቀናት ውስጥ ይወጣሉ።',
    faq4q: 'ለቴክኒካዊ ድጋፍ ማን ማግኘት ይቻላል?',
    faq4a: 'ለቴክኒካዊ ጉዳዮች support@moe.gov ኢሜይል ያድርጉ ወይም የድጋፍ መስመራችንን ይደውሉ።',

    // Sidebar — Admin
    sidebarDashboard: 'ዳሽቦርድ',
    sidebarReviewSubmissions: 'ማቅረቢያዎችን ይገምግሙ',
    sidebarIssueCertificate: 'ምስክር ወረቀት አውጣ',
    sidebarInstitutions: 'ተቋማትን አስተዳድር',
    sidebarUsers: 'ተጠቃሚዎችን አስተዳድር',
    sidebarCorrections: 'ማስተካከያዎች',
    sidebarVerificationLogs: 'የማረጋገጫ መዝገቦች',
    sidebarReports: 'ሪፖርቶች',
    sidebarFeedback: 'አስተያየቶች እና ግብረ-መልሶች',
    sidebarSettings: 'ቅንብሮች',
    sidebarAdminPanel: 'የአስተዳዳሪ ፓነል',

    // Sidebar — Student
    sidebarMyProfile: 'የእኔ መገለጫ',
    sidebarAcademicStatus: 'የትምህርት ሁኔታ',
    sidebarMyCertificates: 'የእኔ ምስክር ወረቀቶች',
    sidebarRequestCorrection: 'ማስተካከያ ጠይቅ',
    sidebarCorrectionStatus: 'የማስተካከያ ሁኔታ',
    sidebarStudentPanel: 'የተማሪ ፓነል',

    // Sidebar — School
    sidebarRegisterStudent: 'ተማሪ ምዝገባ',
    sidebarSubmitAcademic: 'የትምህርት ውሂብ አስገባ',
    sidebarSubmissionStatus: 'የማቅረቢያ ሁኔታ',
    sidebarStudentsList: 'የተማሪዎች ዝርዝር',
    sidebarSchoolPanel: 'የተቋም ፓነል',

    // Sidebar — Verifier
    sidebarVerifyCertificate: 'ምስክር ወረቀት አረጋግጥ',
    sidebarVerifierPanel: 'የአረጋጋጭ ፓነል',

    // Feedback page
    feedbackTitle: 'አስተያየቶች እና ግብረ-መልሶች',
    feedbackFrom: 'ከ',
    feedbackNoMessages: 'እስካሁን ምንም አስተያየቶች የሉም።',
    feedbackRefresh: 'አድስ',
    feedbackSubject: 'ርዕሰ ጉዳይ',
    feedbackDate: 'ቀን',
    feedbackLoading: 'እየጫነ...',
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');
  const t = (key) => translations[lang][key] || translations['en'][key] || key;
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
