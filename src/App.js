/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

// ---------- Styles (inline object for simplicity) ----------
const styles = {
  container: { display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif", backgroundColor: '#f1f5f9', color: '#0f172a' },
  sidebar: { width: 280, background: 'linear-gradient(180deg, #0f3b5c 0%, #0a2c44 100%)', color: 'white', position: 'fixed', height: '100vh', overflowY: 'auto', transition: 'all 0.3s', zIndex: 100, boxShadow: '4px 0 20px rgba(0,0,0,0.1)' },
  sidebarHeader: { padding: '30px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' },
  schoolLogo: { width: 90, height: 90, margin: '0 auto 16px', background: 'rgba(255,255,255,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer', border: '3px dashed rgba(255,255,255,0.3)' },
  navItem: { padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', transition: 'all 0.3s', color: 'rgba(255,255,255,0.8)', fontWeight: 600, borderLeft: '4px solid transparent' },
  mainContent: { flex: 1, marginLeft: 280, padding: '32px 40px', transition: 'margin-left 0.3s', backgroundColor: '#f1f5f9' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36, flexWrap: 'wrap', gap: 20, background: 'white', padding: '24px 28px', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  actionCard: { background: 'white', borderRadius: 24, padding: '28px 24px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s', border: '2px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  statCard: { background: 'white', borderRadius: 20, padding: 24, border: '2px solid #e2e8f0' },
  tableContainer: { background: 'white', borderRadius: 24, padding: 28, border: '2px solid #e2e8f0', marginBottom: 36, overflowX: 'auto' },
  modalOverlay: { display: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, justifyContent: 'center', alignItems: 'center' },
  modalContent: { background: 'white', borderRadius: 28, padding: 32, maxWidth: 1000, width: '90%', maxHeight: '90vh', overflowY: 'auto' },
  btnAdd: { background: 'linear-gradient(135deg, #0f3b5c, #2c7da0)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 },
  badge: { padding: '4px 12px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700, background: '#e0f2fe', color: '#0369a1' }
};

// ---------- Helper Functions ----------
const getWeeklyJoinData = (studentsList) => {
  const weeks = ["Week 1 (1-7)", "Week 2 (8-14)", "Week 3 (15-21)", "Week 4 (22-28)", "Week 5 (29-31)"];
  const counts = [0, 0, 0, 0, 0];
  studentsList.forEach((s) => {
    if (!s.joinDate) return;
    const day = new Date(s.joinDate).getDate();
    if (day <= 7) counts[0]++;
    else if (day <= 14) counts[1]++;
    else if (day <= 21) counts[2]++;
    else if (day <= 28) counts[3]++;
    else counts[4]++;
  });
  return { weeks, counts };
};

const getClassDistribution = (studentsList) => {
  const map = {};
  studentsList.forEach((s) => {
    map[s.classType] = (map[s.classType] || 0) + 1;
  });
  return { labels: Object.keys(map), data: Object.values(map) };
};

// ---------- Main App Component ----------
const App = () => {
  // ----- State -----
  const [students, setStudents] = useState([
    { id: 1, name: "Alex Johnson", email: "alex@ict.edu", gender: "Male", phone: "12345678", classType: "Java", major: "Computer Science", className: "Java Programming", classTime: "Morning (7 AM - 11 AM) - Monday to Friday", classTypeCategory: "Normal Class", tuitionFee: "500", joinDate: "2025-03-01", paymentDate: "2025-02-28", startDate: "2025-03-05", endDate: "2025-06-20", status: "Active" },
    { id: 2, name: "Maria Garcia", email: "maria@ict.edu", gender: "Female", phone: "23456789", classType: "Java 2", major: "Software Engineering", className: "Advanced Java", classTime: "Afternoon (1 PM - 4:30 PM) - Monday to Friday", classTypeCategory: "Normal Class", tuitionFee: "550", joinDate: "2025-03-05", paymentDate: "2025-03-03", startDate: "2025-03-10", endDate: "2025-07-01", status: "Active" },
    { id: 3, name: "James Kim", email: "james@ict.edu", gender: "Male", phone: "34567890", classType: "C/C++", major: "Computer Engineering", className: "C++ Programming", classTime: "Evening (6 PM - 8 PM) - Monday to Friday", classTypeCategory: "Normal Class", tuitionFee: "600", joinDate: "2025-03-10", paymentDate: "2025-03-08", startDate: "2025-03-15", endDate: "2025-06-30", status: "Active" },
    { id: 4, name: "Linda Chen", email: "linda@ict.edu", gender: "Female", phone: "45678901", classType: "Python", major: "Data Science", className: "Python Programming", classTime: "Morning (8 AM - 11:30 AM) - Saturday & Sunday", classTypeCategory: "Weekend Class", tuitionFee: "650", joinDate: "2025-03-12", paymentDate: "2025-03-10", startDate: "2025-03-18", endDate: "2025-07-10", status: "Active" },
    { id: 5, name: "Robert Taylor", email: "robert@ict.edu", gender: "Male", phone: "56789012", classType: "Web Full-Stack", major: "Web Development", className: "Full Stack Web", classTime: "Morning (8 AM - 11:30 AM) - Saturday & Sunday", classTypeCategory: "Weekend Class", tuitionFee: "700", joinDate: "2025-03-15", paymentDate: "2025-03-12", startDate: "2025-03-20", endDate: "2025-08-15", status: "Active" },
    { id: 6, name: "Sophia Martinez", email: "sophia@ict.edu", gender: "Female", phone: "67890123", classType: "Java", major: "Computer Science", className: "Java Programming", classTime: "Afternoon (1 PM - 4:30 PM) - Monday to Friday", classTypeCategory: "Normal Class", tuitionFee: "500", joinDate: "2025-03-18", paymentDate: "2025-03-16", startDate: "2025-03-22", endDate: "2025-07-05", status: "Active" },
    { id: 7, name: "William Brown", email: "william@ict.edu", gender: "Male", phone: "78901234", classType: "C/C++", major: "Computer Engineering", className: "C++ Programming", classTime: "Evening (6 PM - 8 PM) - Monday to Friday", classTypeCategory: "Normal Class", tuitionFee: "600", joinDate: "2025-03-20", paymentDate: "2025-03-18", startDate: "2025-03-25", endDate: "2025-07-12", status: "Active" },
    { id: 8, name: "Emma Wilson", email: "emma@ict.edu", gender: "Female", phone: "89012345", classType: "Java 2", major: "Software Engineering", className: "Advanced Java", classTime: "Evening (1 PM - 4:30 PM) - Saturday & Sunday", classTypeCategory: "Weekend Class", tuitionFee: "580", joinDate: "2025-03-22", paymentDate: "2025-03-20", startDate: "2025-03-28", endDate: "2025-07-20", status: "Active" }
  ]);
  
  const [staffList, setStaffList] = useState([
    { id: 1, name: "Dr. Sarah Williams", email: "sarah@ict.edu", gender: "Female", age: 45, phone: "12345678", password: "******", industry: "Education", position: "TEACHER", department: "CS" },
    { id: 2, name: "Michael Brown", email: "michael@ict.edu", gender: "Male", age: 38, phone: "23456789", password: "******", industry: "HR", position: "HR", department: "HR" },
    { id: 3, name: "Emily Davis", email: "emily@ict.edu", gender: "Female", age: 29, phone: "34567890", password: "******", industry: "Administration", position: "STAFF", department: "Admin" },
    { id: 4, name: "David Wilson", email: "david@ict.edu", gender: "Male", age: 35, phone: "45678901", password: "******", industry: "Technology", position: "DEVELOPTER", department: "IT" },
    { id: 5, name: "Jessica Lee", email: "jessica@ict.edu", gender: "Female", age: 32, phone: "56789012", password: "******", industry: "Data Science", position: "TEACHER", department: "Data Science" }
  ]);
  
  const [customers, setCustomers] = useState([
    { id: 1, name: "TechCorp Solutions", email: "contact@techcorp.com", phone: "12345678", telegram: "@techcorp", company: "TechCorp", photo: null, buildType: "Web Application", language: "Java", price: "5000", startDate: "2025-04-01", endDate: "2025-06-30", status: "In Progress" },
    { id: 2, name: "John Smith", email: "john@gmail.com", phone: "87654321", telegram: "@johnsmith", company: "Freelance", photo: null, buildType: "Mobile App", language: "Flutter", price: "3500", startDate: "2025-04-10", endDate: "2025-05-20", status: "Planning" },
    { id: 3, name: "Innovate Labs", email: "info@innovatelabs.com", phone: "11223344", telegram: "@innovatelabs", company: "Innovate Labs", photo: null, buildType: "Desktop App", language: "C#", price: "7500", startDate: "2025-03-15", endDate: "2025-07-15", status: "In Progress" }
  ]);
  
  const [activeView, setActiveView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [logoUrl, setLogoUrl] = useState(null);
  const [modalOpen, setModalOpen] = useState({ student: false, staff: false, customer: false, estimate: false });
  
  const [newStudent, setNewStudent] = useState({ 
    name: '', email: '', gender: '', phone: '', classType: 'Java', 
    major: '', className: '', classTime: '', classTypeCategory: 'Normal Class', 
    tuitionFee: '', joinDate: '', paymentDate: '', startDate: '', endDate: '' 
  });
  
  const [newStaff, setNewStaff] = useState({ 
    name: '', email: '', gender: '', age: '', phone: '', password: '', 
    industry: '', position: 'STAFF', department: '' 
  });
  
  const [newCustomer, setNewCustomer] = useState({ 
    name: '', email: '', phone: '', telegram: '', company: '', photo: null,
    buildType: 'Web Application', language: 'Java', price: '', 
    startDate: '', endDate: '', status: 'Planning'
  });
  
  const [customerPhotoPreview, setCustomerPhotoPreview] = useState(null);

  // Data arrays
  const userPositions = ['USER', 'ADMIN', 'HR', 'STAFF', 'TEACHER', 'STUDENT', 'DEVELOPTER'];
  const classTypes = ['Java', 'Java 2', 'C/C++', 'Python', 'Web Full-Stack', 'Data Science', 'Mobile Development'];
  const buildTypes = ['Web Application', 'Desktop App', 'Mobile App', 'E-commerce', 'CMS', 'ERP System', 'API Development', 'Game Development'];
  const languages = ['Java', 'Python', 'C#', 'Go', 'Rust', 'Node.js', 'PHP', 'JavaScript', 'TypeScript', 'Flutter', 'React Native', 'C++', 'Ruby'];
  const projectStatuses = ['Planning', 'In Progress', 'Review', 'Completed', 'On Hold', 'Cancelled'];

  // Chart refs
  const weeklyChartRef = useRef(null);
  const pieChartRef = useRef(null);
  let weeklyChartInstance = useRef(null);
  let pieChartInstance = useRef(null);

  // Stats
  const totalStudents = students.length;
  const estimatedStudents = Math.floor(totalStudents * 1.25) + 6;
  
  const filteredStudents = students.filter((s) => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.classType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredCustomers = customers.filter((c) => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.buildType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handlers
  const handleAddStudent = (e) => {
    e.preventDefault();
    const newId = students.length + 1;
    setStudents([...students, { id: newId, ...newStudent, status: 'Active' }]);
    setNewStudent({ 
      name: '', email: '', gender: '', phone: '', classType: 'Java', 
      major: '', className: '', classTime: '', classTypeCategory: 'Normal Class', 
      tuitionFee: '', joinDate: '', paymentDate: '', startDate: '', endDate: '' 
    });
    setModalOpen({ ...modalOpen, student: false });
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    const newId = staffList.length + 1;
    setStaffList([...staffList, { id: newId, ...newStaff }]);
    setNewStaff({ 
      name: '', email: '', gender: '', age: '', phone: '', password: '', 
      industry: '', position: 'STAFF', department: '' 
    });
    setModalOpen({ ...modalOpen, staff: false });
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    const newId = customers.length + 1;
    setCustomers([...customers, { id: newId, ...newCustomer, photo: customerPhotoPreview }]);
    setNewCustomer({ 
      name: '', email: '', phone: '', telegram: '', company: '', photo: null,
      buildType: 'Web Application', language: 'Java', price: '', 
      startDate: '', endDate: '', status: 'Planning'
    });
    setCustomerPhotoPreview(null);
    setModalOpen({ ...modalOpen, customer: false });
  };

  const handleCustomerPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCustomerPhotoPreview(ev.target.result);
        setNewCustomer({ ...newCustomer, photo: ev.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoUrl(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  // Charts
  useEffect(() => {
    const weeklyData = getWeeklyJoinData(students);
    const classDist = getClassDistribution(students);

    if (weeklyChartInstance.current) weeklyChartInstance.current.destroy();
    if (pieChartInstance.current) pieChartInstance.current.destroy();

    if (weeklyChartRef.current) {
      weeklyChartInstance.current = new Chart(weeklyChartRef.current, {
        type: 'line',
        data: {
          labels: weeklyData.weeks,
          datasets: [{ 
            label: 'Students Joined', 
            data: weeklyData.counts, 
            borderColor: '#2c7da0', 
            backgroundColor: 'rgba(44,125,160,0.1)', 
            tension: 0.3, 
            fill: true, 
            pointBackgroundColor: '#0f3b5c',
            pointBorderColor: '#0f3b5c',
            pointRadius: 5
          }]
        },
        options: { 
          responsive: true, 
          maintainAspectRatio: true,
          plugins: { legend: { position: 'top' } }
        }
      });
    }
    if (pieChartRef.current) {
      pieChartInstance.current = new Chart(pieChartRef.current, {
        type: 'doughnut',
        data: { 
          labels: classDist.labels, 
          datasets: [{ 
            data: classDist.data, 
            backgroundColor: ['#0f3b5c', '#2c7da0', '#3a7ca5', '#5fa8d3', '#89c2d9'], 
            borderWidth: 0 
          }] 
        },
        options: { 
          responsive: true, 
          maintainAspectRatio: true,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }
    return () => {
      if (weeklyChartInstance.current) weeklyChartInstance.current.destroy();
      if (pieChartInstance.current) pieChartInstance.current.destroy();
    };
  }, [students]);

  // Render Dashboard
  const renderDashboard = () => (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24, marginBottom: 40 }}>
        <div style={styles.actionCard} onClick={() => setActiveView('students')}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📚</div>
          <h3>Total Students</h3>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{totalStudents}</div>
          <span style={styles.badge}>Click to manage</span>
        </div>
        <div style={styles.actionCard} onClick={() => setModalOpen({ ...modalOpen, estimate: true })}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📈</div>
          <h3>Estimate Students</h3>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{estimatedStudents}</div>
          <span style={styles.badge}>Next intake</span>
        </div>
        <div style={styles.actionCard} onClick={() => setActiveView('staff')}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>👥</div>
          <h3>Staff Members</h3>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{staffList.length}</div>
          <span style={styles.badge}>View all</span>
        </div>
        <div style={styles.actionCard} onClick={() => setActiveView('customers')}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>💼</div>
          <h3>Active Projects</h3>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{customers.filter(c => c.status === 'In Progress').length}</div>
          <span style={styles.badge}>In progress</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 36 }}>
        <div style={styles.statCard}><h4>Total Students</h4><div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{totalStudents}</div></div>
        <div style={styles.statCard}><h4>Estimate Students</h4><div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{estimatedStudents}</div></div>
        <div style={styles.statCard}><h4>Staff Members</h4><div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{staffList.length}</div></div>
        <div style={styles.statCard}><h4>Total Projects</h4><div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f3b5c' }}>{customers.length}</div></div>
      </div>

      <div id="chartsSection" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 36 }}>
        <div style={{ background: 'white', borderRadius: 24, padding: 28, border: '2px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 20 }}>📈 Weekly Join Trend</h3>
          <canvas ref={weeklyChartRef} style={{ maxHeight: 300, width: '100%' }}></canvas>
        </div>
        <div style={{ background: 'white', borderRadius: 24, padding: 28, border: '2px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 20 }}>🥧 Class Type Distribution</h3>
          <canvas ref={pieChartRef} style={{ maxHeight: 300, width: '100%' }}></canvas>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 24, padding: 28, marginBottom: 36, border: '2px solid #e2e8f0' }}>
        <h3 style={{ marginBottom: 20 }}>📅 Weekly Enrollment (Join Date)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 20 }}>
          {getWeeklyJoinData(students).weeks.map((week, idx) => (
            <div key={idx} style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)', borderRadius: 18, padding: 18, textAlign: 'center' }}>
              <div style={{ fontWeight: 700 }}>{week}</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: '#2c7da0' }}>{getWeeklyJoinData(students).counts[idx]}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.tableContainer}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <h3>📋 Recent Students</h3>
          <button style={styles.btnAdd} onClick={() => setActiveView('students')}>View All →</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              <th style={{ padding: 12, textAlign: 'left' }}>ID</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Name</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Class Type</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Major</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Class Time</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Fee</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Join Date</th>
            </tr>
          </thead>
          <tbody>
            {students.slice(0, 5).map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{s.id}</td>
                <td style={{ padding: 12 }}>{s.name}</td>
                <td style={{ padding: 12 }}><span style={styles.badge}>{s.classType}</span></td>
                <td style={{ padding: 12 }}>{s.major}</td>
                <td style={{ padding: 12 }}>{s.classTime}</td>
                <td style={{ padding: 12 }}>${s.tuitionFee}</td>
                <td style={{ padding: 12 }}>{s.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  // Render Students View
  const renderStudentsView = () => (
    <div style={styles.tableContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <h3>👨‍🎓 All Students — Complete Information</h3>
        <button style={styles.btnAdd} onClick={() => setModalOpen({ ...modalOpen, student: true })}>+ Add Student</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ minWidth: 1400, width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              <th style={{ padding: 12 }}>ID</th><th style={{ padding: 12 }}>Name</th><th style={{ padding: 12 }}>Email</th>
              <th style={{ padding: 12 }}>Gender</th><th style={{ padding: 12 }}>Phone</th><th style={{ padding: 12 }}>Class Type</th>
              <th style={{ padding: 12 }}>Major</th><th style={{ padding: 12 }}>Class Name</th><th style={{ padding: 12 }}>Class Time</th>
              <th style={{ padding: 12 }}>Category</th><th style={{ padding: 12 }}>Fee</th><th style={{ padding: 12 }}>Join Date</th><th style={{ padding: 12 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{s.id}</td>
                <td style={{ padding: 12 }}>{s.name}</td>
                <td style={{ padding: 12 }}>{s.email}</td>
                <td style={{ padding: 12 }}>{s.gender}</td>
                <td style={{ padding: 12 }}>{s.phone}</td>
                <td style={{ padding: 12 }}><span style={styles.badge}>{s.classType}</span></td>
                <td style={{ padding: 12 }}>{s.major}</td>
                <td style={{ padding: 12 }}>{s.className}</td>
                <td style={{ padding: 12 }}>{s.classTime}</td>
                <td style={{ padding: 12 }}>{s.classTypeCategory}</td>
                <td style={{ padding: 12 }}>${s.tuitionFee}</td>
                <td style={{ padding: 12 }}>{s.joinDate}</td>
                <td style={{ padding: 12 }}><span style={{ ...styles.badge, background: '#dcfce7', color: '#166534' }}>{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Render Staff View
  const renderStaffView = () => (
    <div style={styles.tableContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h3>👨‍🏫 Staff Directory</h3>
        <button style={styles.btnAdd} onClick={() => setModalOpen({ ...modalOpen, staff: true })}>+ Add Staff</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ minWidth: 1200, width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              <th style={{ padding: 12 }}>ID</th><th style={{ padding: 12 }}>Name</th><th style={{ padding: 12 }}>Email</th>
              <th style={{ padding: 12 }}>Gender</th><th style={{ padding: 12 }}>Age</th><th style={{ padding: 12 }}>Phone</th>
              <th style={{ padding: 12 }}>Industry</th><th style={{ padding: 12 }}>Position</th><th style={{ padding: 12 }}>Department</th>
            </tr>
          </thead>
          <tbody>
            {staffList.map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{s.id}</td>
                <td style={{ padding: 12 }}>{s.name}</td>
                <td style={{ padding: 12 }}>{s.email}</td>
                <td style={{ padding: 12 }}>{s.gender}</td>
                <td style={{ padding: 12 }}>{s.age}</td>
                <td style={{ padding: 12 }}>{s.phone}</td>
                <td style={{ padding: 12 }}>{s.industry}</td>
                <td style={{ padding: 12 }}><span style={{ ...styles.badge, background: '#e0e7ff', color: '#4338ca' }}>{s.position}</span></td>
                <td style={{ padding: 12 }}>{s.department}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Render Customers/Projects View
  const renderCustomersView = () => (
    <div style={styles.tableContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <h3>💼 Customer Projects - Build Management</h3>
        <button style={styles.btnAdd} onClick={() => setModalOpen({ ...modalOpen, customer: true })}>+ New Project</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ minWidth: 1400, width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              <th style={{ padding: 12 }}>ID</th>
              <th style={{ padding: 12 }}>Photo</th>
              <th style={{ padding: 12 }}>Customer</th>
              <th style={{ padding: 12 }}>Email</th>
              <th style={{ padding: 12 }}>Phone</th>
              <th style={{ padding: 12 }}>Telegram</th>
              <th style={{ padding: 12 }}>Company</th>
              <th style={{ padding: 12 }}>Build Type</th>
              <th style={{ padding: 12 }}>Language</th>
              <th style={{ padding: 12 }}>Price ($)</th>
              <th style={{ padding: 12 }}>Start Date</th>
              <th style={{ padding: 12 }}>End Date</th>
              <th style={{ padding: 12 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{c.id}</td>
                <td style={{ padding: 12 }}>
                  {c.photo ? 
                    <img src={c.photo} alt={c.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} /> : 
                    <span style={{ fontSize: 30 }}>👤</span>
                  }
                </td>
                <td style={{ padding: 12 }}><strong>{c.name}</strong></td>
                <td style={{ padding: 12 }}>{c.email}</td>
                <td style={{ padding: 12 }}>{c.phone}</td>
                <td style={{ padding: 12 }}>{c.telegram}</td>
                <td style={{ padding: 12 }}>{c.company}</td>
                <td style={{ padding: 12 }}><span style={styles.badge}>{c.buildType}</span></td>
                <td style={{ padding: 12 }}>{c.language}</td>
                <td style={{ padding: 12, color: '#2c7da0', fontWeight: 700 }}>${c.price}</td>
                <td style={{ padding: 12 }}>{c.startDate}</td>
                <td style={{ padding: 12 }}>{c.endDate}</td>
                <td style={{ padding: 12 }}>
                  <span style={{ 
                    ...styles.badge, 
                    background: c.status === 'Completed' ? '#dcfce7' : c.status === 'In Progress' ? '#dbeafe' : '#fef3c7',
                    color: c.status === 'Completed' ? '#166534' : c.status === 'In Progress' ? '#1e40af' : '#92400e'
                  }}>{c.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Modals
  const renderModals = () => (
    <>
      {/* Student Modal */}
      <div style={{ ...styles.modalOverlay, display: modalOpen.student ? 'flex' : 'none' }} onClick={() => setModalOpen({ ...modalOpen, student: false })}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <span style={{ float: 'right', fontSize: 28, cursor: 'pointer' }} onClick={() => setModalOpen({ ...modalOpen, student: false })}>&times;</span>
          <h2>📝 Enroll New Student</h2>
          <form onSubmit={handleAddStudent}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div><label>Full Name *</label><input type="text" required value={newStudent.name} onChange={(e) => setNewStudent({...newStudent, name: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Email *</label><input type="email" required value={newStudent.email} onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Gender *</label>
                <select value={newStudent.gender} onChange={(e) => setNewStudent({...newStudent, gender: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  <option value="">Select Gender</option><option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div><label>Phone Number (6-8 digits) *</label><input type="text" required pattern="[0-9]{6,8}" value={newStudent.phone} onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})} placeholder="e.g., 12345678" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Class Type *</label>
                <select value={newStudent.classType} onChange={(e) => setNewStudent({...newStudent, classType: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  {classTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div><label>Major / Course *</label>
                <input type="text" required value={newStudent.major} onChange={(e) => setNewStudent({...newStudent, major: e.target.value})} placeholder="e.g., Computer Science" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} />
              </div>
            </div>
            <div style={{ marginTop: 16 }}><label>Class Name (Admin fills) *</label><input type="text" required value={newStudent.className} onChange={(e) => setNewStudent({...newStudent, className: e.target.value})} placeholder="e.g., Java Programming Batch 2025" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Class Time *</label>
                <select value={newStudent.classTime} onChange={(e) => setNewStudent({...newStudent, classTime: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  <option value="">Select Time Slot</option>
                  <option>Morning (7 AM - 11 AM) - Monday to Friday</option>
                  <option>Afternoon (1 PM - 4:30 PM) - Monday to Friday</option>
                  <option>Evening (6 PM - 8 PM) - Monday to Friday</option>
                  <option>Morning (8 AM - 11:30 AM) - Saturday & Sunday</option>
                  <option>Evening (1 PM - 4:30 PM) - Saturday & Sunday</option>
                </select>
              </div>
              <div><label>Class Category *</label>
                <select value={newStudent.classTypeCategory} onChange={(e) => setNewStudent({...newStudent, classTypeCategory: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  <option>Normal Class</option><option>Weekend Class</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 16 }}><label>Tuition Fee ($) *</label><input type="number" required value={newStudent.tuitionFee} onChange={(e) => setNewStudent({...newStudent, tuitionFee: e.target.value})} placeholder="e.g., 500" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Join Date *</label><input type="date" required value={newStudent.joinDate} onChange={(e) => setNewStudent({...newStudent, joinDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Payment Date *</label><input type="date" required value={newStudent.paymentDate} onChange={(e) => setNewStudent({...newStudent, paymentDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Class Start *</label><input type="date" required value={newStudent.startDate} onChange={(e) => setNewStudent({...newStudent, startDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Class End *</label><input type="date" required value={newStudent.endDate} onChange={(e) => setNewStudent({...newStudent, endDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 28 }}>
              <button type="button" style={{ background: '#e2e8f0', padding: '10px 28px', borderRadius: 12, border: 'none', fontWeight: 700, cursor: 'pointer' }} onClick={() => setModalOpen({ ...modalOpen, student: false })}>Cancel</button>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #0f3b5c, #2c7da0)', color: 'white', padding: '10px 28px', borderRadius: 12, border: 'none', fontWeight: 700, cursor: 'pointer' }}>Register</button>
            </div>
          </form>
        </div>
      </div>

      {/* Staff Modal */}
      <div style={{ ...styles.modalOverlay, display: modalOpen.staff ? 'flex' : 'none' }} onClick={() => setModalOpen({ ...modalOpen, staff: false })}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <span style={{ float: 'right', fontSize: 28, cursor: 'pointer' }} onClick={() => setModalOpen({ ...modalOpen, staff: false })}>&times;</span>
          <h2>👨‍💼 Sign Up Staff</h2>
          <form onSubmit={handleAddStaff}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div><label>Full Name *</label><input type="text" required value={newStaff.name} onChange={(e) => setNewStaff({...newStaff, name: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Email *</label><input type="email" required value={newStaff.email} onChange={(e) => setNewStaff({...newStaff, email: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Gender *</label>
                <select value={newStaff.gender} onChange={(e) => setNewStaff({...newStaff, gender: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  <option value="">Select Gender</option><option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div><label>Age *</label><input type="number" required min="18" max="100" value={newStaff.age} onChange={(e) => setNewStaff({...newStaff, age: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Phone Number *</label><input type="tel" required value={newStaff.phone} onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Password *</label><input type="password" required value={newStaff.password} onChange={(e) => setNewStaff({...newStaff, password: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Industry *</label>
                <select value={newStaff.industry} onChange={(e) => setNewStaff({...newStaff, industry: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  <option value="">Select Industry</option>
                  <option>Education</option><option>Technology</option><option>HR</option><option>Administration</option>
                  <option>Data Science</option><option>IT</option><option>Finance</option><option>Healthcare</option>
                </select>
              </div>
              <div><label>Position / Role *</label>
                <select value={newStaff.position} onChange={(e) => setNewStaff({...newStaff, position: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  {userPositions.map((pos) => <option key={pos} value={pos}>{pos}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginTop: 16 }}><label>Department *</label><input type="text" required value={newStaff.department} onChange={(e) => setNewStaff({...newStaff, department: e.target.value})} placeholder="e.g., IT, HR, CS, Admin" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 28 }}>
              <button type="button" onClick={() => setModalOpen({ ...modalOpen, staff: false })} style={{ background: '#e2e8f0', padding: '10px 28px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #0f3b5c, #2c7da0)', color: 'white', padding: '10px 28px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700 }}>Sign Up</button>
            </div>
          </form>
        </div>
      </div>

      {/* Customer/Project Modal */}
      <div style={{ ...styles.modalOverlay, display: modalOpen.customer ? 'flex' : 'none' }} onClick={() => setModalOpen({ ...modalOpen, customer: false })}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <span style={{ float: 'right', fontSize: 28, cursor: 'pointer' }} onClick={() => setModalOpen({ ...modalOpen, customer: false })}>&times;</span>
          <h2>🚀 New Project Request</h2>
          <form onSubmit={handleAddCustomer}>
            <h3 style={{ marginTop: 16, marginBottom: 16, color: '#0f3b5c' }}>📋 Customer Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div><label>Customer Name *</label><input type="text" required value={newCustomer.name} onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Email *</label><input type="email" required value={newCustomer.email} onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Phone Number *</label><input type="tel" required value={newCustomer.phone} onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Telegram Username</label><input type="text" value={newCustomer.telegram} onChange={(e) => setNewCustomer({...newCustomer, telegram: e.target.value})} placeholder="@username" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Company Name</label><input type="text" value={newCustomer.company} onChange={(e) => setNewCustomer({...newCustomer, company: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>Customer Photo</label><input type="file" accept="image/*" onChange={handleCustomerPhotoUpload} style={{ width: '100%', padding: 8, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            {customerPhotoPreview && <img src={customerPhotoPreview} alt="Preview" style={{ width: 50, height: 50, borderRadius: '50%', marginTop: 8, objectFit: 'cover' }} />}
            
            <h3 style={{ marginTop: 24, marginBottom: 16, color: '#0f3b5c' }}>💻 Project Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div><label>Build Type *</label>
                <select value={newCustomer.buildType} onChange={(e) => setNewCustomer({...newCustomer, buildType: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  {buildTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div><label>Programming Language *</label>
                <select value={newCustomer.language} onChange={(e) => setNewCustomer({...newCustomer, language: e.target.value})} required style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                  {languages.map((lang) => <option key={lang} value={lang}>{lang}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginTop: 16 }}><label>Project Price ($) *</label><input type="number" required value={newCustomer.price} onChange={(e) => setNewCustomer({...newCustomer, price: e.target.value})} placeholder="e.g., 5000" style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <div><label>Start Date *</label><input type="date" required value={newCustomer.startDate} onChange={(e) => setNewCustomer({...newCustomer, startDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
              <div><label>End Date *</label><input type="date" required value={newCustomer.endDate} onChange={(e) => setNewCustomer({...newCustomer, endDate: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }} /></div>
            </div>
            <div style={{ marginTop: 16 }}><label>Project Status *</label>
              <select value={newCustomer.status} onChange={(e) => setNewCustomer({...newCustomer, status: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                {projectStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 28 }}>
              <button type="button" onClick={() => setModalOpen({ ...modalOpen, customer: false })} style={{ background: '#e2e8f0', padding: '10px 28px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #0f3b5c, #2c7da0)', color: 'white', padding: '10px 28px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700 }}>Create Project</button>
            </div>
          </form>
        </div>
      </div>

      {/* Estimate Modal */}
      <div style={{ ...styles.modalOverlay, display: modalOpen.estimate ? 'flex' : 'none' }} onClick={() => setModalOpen({ ...modalOpen, estimate: false })}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <span style={{ float: 'right', fontSize: 28, cursor: 'pointer' }} onClick={() => setModalOpen({ ...modalOpen, estimate: false })}>&times;</span>
          <h2>📈 Estimate Next Intake</h2>
          <div style={{ textAlign: 'center', padding: 30 }}>
            <div style={{ fontSize: '3rem', fontWeight: 900, color: '#0f3b5c' }}>{estimatedStudents}</div>
            <p>Expected students next semester</p>
          </div>
          <button onClick={() => setModalOpen({ ...modalOpen, estimate: false })} style={{ background: '#0f3b5c', color: 'white', padding: '10px 28px', borderRadius: 12, border: 'none', cursor: 'pointer', width: '100%' }}>Close</button>
        </div>
      </div>
    </>
  );

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.schoolLogo} onClick={() => document.getElementById('logoInput').click()}>
            {logoUrl ? <img src={logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40 }}>🏫</span>}
          </div>
          <input type="file" id="logoInput" style={{ display: 'none' }} accept="image/*" onChange={handleLogoUpload} />
          <h2>ICT Center</h2>
          <p>Class & Project Tracker</p>
        </div>
        {['dashboard', 'students', 'staff', 'customers'].map((view) => (
          <div key={view} style={{ ...styles.navItem, ...(activeView === view ? { background: 'rgba(44,125,160,0.3)', color: 'white', borderLeftColor: '#5fa8d3' } : {}) }} onClick={() => setActiveView(view)}>
            <span style={{ fontSize: 20 }}>{view === 'dashboard' ? '📊' : view === 'students' ? '👨‍🎓' : view === 'staff' ? '👨‍🏫' : '💼'}</span>
            <span>{view.charAt(0).toUpperCase() + view.slice(1)}</span>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.topBar}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f3b5c' }}>{activeView === 'dashboard' ? '📊 Admin Dashboard' : activeView === 'students' ? '👨‍🎓 Student Management' : activeView === 'staff' ? '👨‍🏫 Staff Directory' : '💼 Project Management'}</h1>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
            <input type="text" placeholder={activeView === 'customers' ? "Search projects..." : "Search students..."} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: '10px 16px 10px 42px', border: '2px solid #e2e8f0', borderRadius: 12, width: 280 }} />
          </div>
        </div>

        {activeView === 'dashboard' && renderDashboard()}
        {activeView === 'students' && renderStudentsView()}
        {activeView === 'staff' && renderStaffView()}
        {activeView === 'customers' && renderCustomersView()}
      </div>

      {renderModals()}
    </div>
  );
};

export default App;