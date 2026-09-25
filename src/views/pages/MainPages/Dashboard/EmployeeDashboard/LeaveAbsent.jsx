import { useState, useEffect } from "react";

const TotalAbsences = ({ user }) => {
  const [absences, setAbsences] = useState(0);
  const attendance = useState(user?.data.user.attendance || []); // Initialize attendance with user's data
 const getFormattedDate = (day, month, year) => {
   const date = new Date(year, month - 1, day);
   return date.toLocaleDateString("en-GB");
 };
 
  useEffect(() => {
    let absentCount = 0;
    const currentYear = new Date().getFullYear();

    // Loop through each month (1-12)
    for (let month = 1; month <= 12; month++) {
      const daysInMonth = new Date(currentYear, month, 0).getDate(); // Get number of days in the month

      // Loop through each day of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getFormattedDate(day, month, currentYear);

        // Check if attendance exists for the current user on the given date
        if (!attendance.some(entry => new Date(entry.date).toLocaleDateString("en-GB") === dateKey)) {
          absentCount++;
        }
      }
    }

    setAbsences(absentCount);
  }, [attendance, user]); // Include user only if necessary for dependencies

  return <div>{absences}</div>;
};

export default TotalAbsences;
