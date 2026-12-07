import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Table } from "antd";
import { useSelector, useDispatch } from "react-redux";
import Breadcrumbs from "../../../components/Breadcrumbs";
import DeleteModal from "../../../components/modelpopup/DeleteModal";
import SearchBox from "../../../components/SearchBox";
import DepartmentModal from "../../../components/modelpopup/DepartmentModal";
import useFetch from "../../../hooks/api/fetchHook";
import UsePostData from "../../../hooks/api/PostHook";
import Loading from "../../../hooks/utils/Loading/Loading";
import Error404 from "../../../hooks/utils/Error/Error";
import { toast } from "react-toastify";
import {
  updateDepartment,
  deleteDepartment,
} from "../../../store/slices/EmployeeSlice";

const Department = () => {
  const { userToken, userRole } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [refreshData, setRefreshData] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [mode, setMode] = useState();
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const options = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
  };

  const { apiData, isLoading, isError } = useFetch(
    `${process.env.REACT_APP_BASE_URL }/api/departments`,
    options,
    refreshData
  );

  const departmentData = apiData?.data?.departments || [];
  const departmentElements = departmentData.map((department, index) => ({
    key: index,
    departmentId: department._id,
    id: index + 1,
    departmentName: department.name,
    description: department.description,
    type: department.type,
    manager: department?.manager?._id,
    managerName:
      department?.manager?.firstName && department?.manager?.lastName
        ? `${department?.manager?.firstName} ${department?.manager?.lastName}`
        : "Not Available",
  }));
  const columns = [
    {
      title: "#",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: "10%",
    },
    {
      title: "Department Name",
      dataIndex: "departmentName",
      sorter: (a, b) => a.departmentName.length - b.departmentName.length,
      width: "30%",
    },
    {
      title: "Description",
      dataIndex: "description",
      sorter: (a, b) => a.description.length - b.description.length,
      width: "40%",
    },
    {
      title: "Department Type",
      dataIndex: "type",
      sorter: (a, b) => a.type.length - b.type.length,
      width: "30%",
    },
    {
      title: "Manager",
      dataIndex: "managerName",
      sorter: (a, b) => a.manager.length - b.manager.length,
      width: "10%",
    },

    ...(userRole === "hr" || userRole === "admin"
      ? [
          {
            title: "Action",
            className: "text-end",
            render: (_, record) => (
              <div className="dropdown dropdown-action text-end">
                <Link
                  to="#"
                  className="action-icon dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <i className="material-icons">more_vert</i>
                </Link>
                <div className="dropdown-menu dropdown-menu-right">
                  <Link
                    className="dropdown-item"
                    to="#"
                    data-bs-toggle="modal"
                    data-bs-target="#edit_department"
                    onClick={() => handleEditDepartment(record)}
                  >
                    <i className="fa fa-pencil m-r-5" /> Edit
                  </Link>
                  <Link
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#delete"
                    onClick={() => handleDeleteDepartment(record)}
                  >
                    <i className="fa fa-trash m-r-5" /> Delete
                  </Link>
                </div>
              </div>
            ),
            width: "10%",
          },
        ]
      : []),
  ];

  const { postData } = UsePostData(
    `${process.env.REACT_APP_BASE_URL }/api/departments`
  );

  const handleAddDepartment = async (departmentData) => {
    setLoading(true);

    const result = await postData(departmentData);
    if (result.status === "success") {
      setRefreshData((prev) => !prev);
    } else {
      // console.error("Failed to add department:", result.message);
      toast.error(result.message || "Failed to add department");
    }
    setLoading(false);
  };

  const handleEditDepartment = (department) => {
    setSelectedDepartment(department);
    setMode("edit");
  };

  const handleUpdateDepartment = async (departmentData) => {
    setLoading(true);
    if (selectedDepartment) {
      await dispatch(
        updateDepartment({
          departmentId: selectedDepartment.departmentId,
          data: departmentData,
        })
      );
      setSelectedDepartment(null);
      setMode("edit");
      setRefreshData((prev) => !prev);
    }
    setLoading(false);
  };

  const handleDeleteDepartment = (department) => {
    setSelectedDepartment(department);
  };

  const handleDelete = () => {
    if (selectedDepartment) {
      dispatch(deleteDepartment(selectedDepartment.departmentId))
        .then(() => {
          setRefreshData((prev) => !prev);
          toast.success("Department Deleted Successfully!");
        })
        .catch((error) => {
          // console.error("Failed to delete department:", error);
          toast.error(error.message || "Failed to delete department:");
        });
    }
  };

  const handleTableChange = (paginationConfig) => {
    setPagination({
      ...pagination,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    });
  };

  return (
    <div className="page-wrapper">
      <div className="content container-fluid">
        <Breadcrumbs
          maintitle="Department"
          title="Main"
          subtitle="Department"
          modal="#edit_department"
          name="Add Department"
          modalClass="col-auto float-end ms-auto"
        />
        <div className="row">
          <div className="col-md-12">
            <div className="table-responsive mb-3">
              <Table
                columns={columns}
                dataSource={isLoading || isError ? [] : departmentElements}
                className="table-striped"
                rowKey="id"
                pagination={{
                  current: pagination.current,
                  pageSize: pagination.pageSize,
                  showSizeChanger: true,
                  pageSizeOptions: ["10", "25", "50", "100"],
                }}
                onChange={handleTableChange}
                locale={{
                  emptyText: isLoading ? (
                    <div>
                      <Loading />
                    </div>
                  ) : isError ? (
                    <div className="text-center text-danger">
                      <Error404 />
                    </div>
                  ) : (
                    "No Data"
                  ),
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <DepartmentModal
        onSubmit={handleAddDepartment}
        onEdit={handleUpdateDepartment}
        editDepartment={selectedDepartment}
        mode={mode}
      />
      <DeleteModal onDeleteLeave={handleDelete} />
      {loading && (
        <div className="loading-overlay">
          <Loading />
        </div>
      )}
    </div>
  );
};

export default Department;
