import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Timetable from './components/Timetable/Timetable';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Timetable />} />
      {/* Add more routes here */}
    </Routes>
  );
};

export default App;
