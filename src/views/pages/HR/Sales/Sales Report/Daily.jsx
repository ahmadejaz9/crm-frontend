import React, { useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs.jsx";
import { useSelector } from "react-redux";
import DatePicker from "react-datepicker";
import useFetch from "../../../hooks/api/fetchHook.jsx";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import ReportTable from "./DailyTable.jsx";
import DeleteModal from "../../../components/modelpopup/DeleteModal.jsx";

const DailyReport = () => {
  const { userToken } = useSelector((state) => state?.auth);
  const [callsAssociate, setReportAssociate] = useState("");
  const [focused, setFocused] = useState(false);

  const [dailyReport, setDailyReport] = useState(true);
  const [startDate, setStartDate] = useState(new Date().toLocaleDateString("en-US"));
  const [endDate, setEndDate] = useState(new Date().toLocaleDateString("en-US"));
  const [user, setUser] = useState("");

  const options = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
  };

  const { apiData } = useFetch(
    `${process.env.REACT_APP_BASE_URL }/api/fields`,
    options
  );

  const typeOptions = [
    {
      label: 'Daily Report',
      value: true,
    },
    {
      label: 'User Report',
      value: false,
    }
  ];

  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      minHeight: "50px",
      borderRadius: "4px",
      borderColor: state.isFocused ? "#ff9b44" : provided.borderColor,
      paddingTop: "10px",
      "&:hover": {
        borderColor: "#ff9b44",
      },
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused ? "#ff9b44" : "#fff",
      color: state.isFocused ? "#fff" : "#000",
      "&:hover": {
        backgroundColor: "#ff9b44",
      },
    }),
  };

  const handleSearch = () => {
    // setStartDate(selectedDate);
    // setEndDate(selectedDateTwo);
    // setUser(callsAssociate);
  };

  return (
    <>
      <div className="page-wrapper">
        <div className="content container-fluid">
          <Breadcrumbs
            maintitle="Report"
            title="Main"
            subtitle="Report"
            modal="#"
            modalClass="col-auto float-end ms-auto"
          />

          <div className="row filter-row">
            <div className="col-12 col-sm-6 col-md-4">
              <div className="input-block mb-3 form-focus select-focus">
                <Select
                  placeholder="Select Report Type"
                  onChange={(type) => setDailyReport(type)}
                  defaultValue={typeOptions[0]}
                  options={typeOptions}
                  styles={customStyles}
                />
                <label className="focus-label">Report Type</label>
              </div>
            </div>
            {!dailyReport && <div className="col-12 col-sm-6 col-md-4">
              <div
                className={
                  focused || callsAssociate !== ""
                    ? "input-block form-focus focused"
                    : "input-block form-focus"
                }
              >
                <input
                  type="text"
                  className="form-control floating"
                  value={callsAssociate}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(callsAssociate !== "")}
                  onChange={(e) => setReportAssociate(e.target.value)}
                />
                <label className="focus-label" onClick={() => setFocused(true)}>
                  Sales Associates
                </label>
              </div>
            </div>}
            <div className="col-12 col-sm-6 col-md-4">
              <div
                className={`input-block mb-3 form-focus focused`}
              >
                <div className="cal-icon focused">
                  <DatePicker
                    className="form-control floating datetimepicker"
                    selected={startDate}
                    onSelect={(date) => setStartDate(date)}
                    onChange={(date) => setStartDate(date)}
                    maxDate={new Date()}
                    dateFormat="dd/MM/yyyy"
                    placeholder="DD/MM/YYYY"
                  />
                </div>
                <label className="focus-label">From</label>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-4">
              <div
                className={`input-block mb-3 form-focus focused`}
              >
                <div className="cal-icon">
                  <DatePicker
                    className="form-control floating datetimepicker"
                    selected={endDate}
                    onSelect={(date) => setEndDate(date)}
                    onChange={(date) => setEndDate(date)}
                    maxDate={new Date()}
                    dateFormat="dd/MM/yyyy"
                    placeholder="DD/MM/YYYY"
                  />
                </div>
                <label className="focus-label">To</label>
              </div>
            </div>

            {/* <div className="col-12 col-sm-6 col-md-4 mb-3">
              <Link
                className="btn btn-success btn-block w-100"
                onClick={handleSearch}
              >
                Search
              </Link>
            </div> */}
          </div>

          <ReportTable
            startDate={startDate}
            endDate={endDate}
            dailyReport={dailyReport}
            user={user}
          />
        </div>
      </div>
      <DeleteModal Name="Delete Estimate" />
    </>
  );
};

export default DailyReport;
