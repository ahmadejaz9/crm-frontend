import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSelector, useDispatch } from "react-redux";
import { fetchDailyReport } from "../../../../../store/slices/CallSlice";

const getMonthName = (monthIndex) => {
  const date = new Date();
  date.setMonth(monthIndex);
  return date.toLocaleString("default", { month: "long" });
};

const getStartAndEndDateOfMonth = (year, month) => {
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0);
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

const Charts = () => {
  const dispatch = useDispatch();
  const { dailyReport } = useSelector((state) => state?.calls || {});
  const loggedInUserId = useSelector((state) => state?.auth?.userInfo?.id);

  const [chartData, setChartData] = useState([]);

  const fetchReportsForLastSevenMonths = async () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const aggregatedMonthlyData = Array.from({ length: 7 }, (_, i) => {
      const monthToFetch = new Date(currentYear, currentMonth - (6 - i));
      const month = monthToFetch.getMonth();
      return {
        month: getMonthName(month),
        "Total Sales": 0,
        "Total Revenue": 0,
      };
    });

    for (let i = 6; i >= 0; i--) {
      const monthToFetch = new Date(currentYear, currentMonth - i);
      const year = monthToFetch.getFullYear();
      const month = monthToFetch.getMonth();

      const { startDate, endDate } = getStartAndEndDateOfMonth(year, month);

      const result = await dispatch(fetchDailyReport({ startDate, endDate }));

      if (Array.isArray(result?.payload)) {
        const userReport = result.payload.filter(
          (report) => report._id === loggedInUserId
        );

        const aggregatedData = userReport.reduce(
          (acc, report) => {
            acc["Total Sales"] += report.totalCalls;
            acc["Total Revenue"] += report.acceptedTransactionTotal;
            return acc;
          },
          { "Total Sales": 0, "Total Revenue": 0 }
        );

        aggregatedMonthlyData[6 - i]["Total Sales"] =
          aggregatedData["Total Sales"];
        aggregatedMonthlyData[6 - i]["Total Revenue"] =
          aggregatedData["Total Revenue"];
      } else {
        console.error("Expected an array, but got:", result.payload);
      }
    }

    return aggregatedMonthlyData;
  };

  useEffect(() => {
    const fetchData = async () => {
      const reports = await fetchReportsForLastSevenMonths();
      setChartData(reports);
    };

    fetchData();
  }, [loggedInUserId, dispatch]);

  return (
    <div>
      <div className="row">
        <div className="col-md-12">
          <div className="row">
            <div className="col-12 text-center">
              <div className="card">
                <div className="card-body">
                  <h3 className="card-title">Your Sales Overview</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart
                      data={chartData}
                      margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                    >
                      <CartesianGrid />
                      <XAxis
                        dataKey="month"
                        padding={{ left: 30, right: 30 }}
                      />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="Total Sales"
                        stroke="#ff9b44"
                        fill="#00c5fb"
                        strokeWidth={3}
                        dot={{ r: 3 }}
                        activeDot={{ r: 7 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Total Revenue"
                        stroke="#fc6075"
                        fill="#0253cc"
                        strokeWidth={3}
                        dot={{ r: 3 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Charts;
