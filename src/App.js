// // App.js
import React from 'react';
import FinancialForm from './FinancialForm';

function App() {
  return (
    <div
      className="App"
      style={{
        backgroundImage: `url('/bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '100vh', // Ensure full height of the page is covered
        // display: 'flex',
        padding: '20px', // Add some padding to the sides
      }}
    >
      <div
        className="container-fluid"
        style={{
          padding: '30px',
          borderRadius: '10px', // Rounded corners for better aesthetics
        }}
      >
        <FinancialForm />
      </div>
    </div>
  );
}

// export default App;
// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import HomePage from './HomePage';
// import GoalPage from './GoalPage';
// import EMIPage from './EMIPage';
// import RiskPage from './RiskPage';
// import ResultsPage from './ResultsPage';

// const App = () => {
//     return (
//         <Router>
//             <Routes>
//                 <Route path="/" element={<HomePage />} />
//                 <Route path="/goal" element={<GoalPage />} />
//                 <Route path="/emi" element={<EMIPage />} />
//                 <Route path="/risk" element={<RiskPage />} />
//                 <Route path="/results" element={<ResultsPage />} />
//             </Routes>
//         </Router>
//     );
// };

export default App;

