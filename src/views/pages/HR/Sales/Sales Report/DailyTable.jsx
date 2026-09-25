import React, { useEffect } from "react";
import { Table } from "antd";
import { useSelector, useDispatch } from "react-redux";
import Loading from "../../../hooks/utils/Loading/Loading";
import Error404 from "../../../hooks/utils/Error/Error";
import { fetchCallReport } from "../../../store/slices/CallSlice";

const DailyTable = ({
  user, startDate, endDate, dailyReport
}) => {
  const dispatch = useDispatch();
  const { report: apiData } = useSelector((state) => state?.calls || {});

  useEffect(() => {
    dispatch(fetchCallReport({ user, startDate, endDate, dailyReport }));
  }, [dispatch, user, startDate, endDate, dailyReport]);

  const reportData = apiData || [];

  const salesElements = reportData?.detailedData?.map((call, index) => ({
    key: index,
    id: call._id,
    employeeName: call.employeeName || 'N/A',
    totalCalls: call.totalCalls || 0,
    exemptedCalls: call.exemptedCalls || 0,
    deadAirCalls: call.deadAirCalls || 0,
    transactionCalls: call.transactionCalls || 0,
    acceptedTransactions: call.acceptedTransactions || 0,
    declinedTransactions: call.declinedTransactions || 0,
    acceptedTransactionTotal: '$' + (call.acceptedTransactionTotal || 0)
  }));

  // Add the summary row at the bottom
  if (reportData?.summaryData?.length > 0) {
    const summary = reportData?.summaryData[0]; // Assuming summaryData contains the summary row
    salesElements.push({
      key: 'summary',
      id: 'summary',
      employeeName: 'Total',
      totalCalls: summary.totalCalls || 0,
      exemptedCalls: summary.exemptedCalls || 0,
      deadAirCalls: summary.deadAirCalls || 0,
      transactionCalls: summary.transactionCalls || 0,
      acceptedTransactions: summary.acceptedTransactions || 0,
      declinedTransactions: summary.declinedTransactions || 0,
      acceptedTransactionTotal: '$' + (summary.acceptedTransactionTotal || 0),
      isSummary: true
    });
  }

  // Define the columns for the table
  const columns = [
    {
      title: "Sales Associate",
      dataIndex: "employeeName",
      sorter: (a, b) => a.employeeName - b.employeeName,
      // fixed: 'left',
      onCell: (record, rowIndex) => ({
        style: {
          backgroundColor: rowIndex % 2 === 0 ? '#f5f5f5' : '#ffffff',
          // zIndex: 1,
          borderRight: '2px solid #d9d9d9',
        },
      }),
    },
    {
      title: "Call Answered Total",
      dataIndex: "totalCalls",
      sorter: (a, b) => a.totalCalls - b.totalCalls,
    },
    {
      title: "Exempted Calls Total",
      dataIndex: "exemptedCalls",
      sorter: (a, b) => a.exemptedCalls - b.exemptedCalls,
    },
    {
      title: "Dead Air(s)",
      dataIndex: "deadAirCalls",
      sorter: (a, b) => a.deadAirCalls - b.deadAirCalls,
    },
    {
      title: "Accepted Transaction Total",
      dataIndex: "transactionCalls",
      sorter: (a, b) => a.transactionCalls - b.transactionCalls,
    },
    {
      title: "Declined Transactions Count",
      dataIndex: "declinedTransactions",
      sorter: (a, b) => a.declinedTransactions - b.declinedTransactions,
    },
    {
      title: "Accepted Transactions Count",
      dataIndex: "acceptedTransactions",
      sorter: (a, b) => a.acceptedTransactions - b.acceptedTransactions,
    },
    {
      title: "Accepted Transactions Total ($)",
      dataIndex: "acceptedTransactionTotal",
      sorter: (a, b) => a.acceptedTransactionTotal - b.acceptedTransactionTotal,
    },
  ];

  const isLoading = false;
  const isError = false;

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error404 />;
  }

  return (
    <div className="row">
      <div className="col-md-12">
        <div className="table-responsive">
          <Table
            columns={columns}
            dataSource={isLoading || isError ? [] : salesElements}
            className="table table-striped custom-table mb-0"
            locale={{
              emptyText: isLoading ? (
                <Loading />
              ) : isError ? (
                <Error404 />
              ) : (
                "No Data"
              ),
            }}
            pagination={false}
          />
        </div>
      </div>
    </div>
  );
};

export default DailyTable;
