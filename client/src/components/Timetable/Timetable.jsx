import axios from 'axios';
import React, { useEffect, useState } from 'react';

const Timetable = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get('http://localhost:8080/api/v1/timetable')
      .then((res) => setData(res.data))
      .catch((err) => console.log(err));
  }, []);

  if (!data || data.length === 0) return <p className='text-8xl' >Loading...</p>;

  // Get table headers dynamically from JSON keys
  const headers = Object.keys(data[0]);

  return (
    <div>
      <h2>Time Table Data</h2>
      <table border="1" cellPadding="5" cellSpacing="0">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header.toUpperCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {headers.map((header) => (
                <td key={header}>{row[header]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Timetable;
