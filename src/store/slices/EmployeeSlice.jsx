// employeeSlice.js
// Check if no function is used then delete it

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const apiUrl = `${process.env.REACT_APP_BASE_URL }/api`; // Adjust the base URL as needed
const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2NmNjMDgyOGE2MTk0MGI5MTQ5NjIwZiIsImlhdCI6MTcyNTA1NTQ3MH0.KoIhDXmWN_fkfA8P6KbAkitVoqCGC6b3AxreetMa-PY";

  export const fetchEmployees = createAsyncThunk(
    "employee/fetchEmployees",
    async ({ page = 1, limit = 10 }, thunkAPI) => {
      const state = thunkAPI.getState();
      const token = state.auth.userToken;
  
      const response = await axios.get(
        `${apiUrl}/users?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
  
      return {
        employees: response.data.data.users,
        total: response.data.total, // Total number of employees from the backend
      };
    }
  );

// Update employee status
export const updateEmployeeStatus = createAsyncThunk(
  "employee/updateEmployeeStatus",
  async (employee) => {
    const response = await axios.patch(
      `${apiUrl}/users/${employee._id}`,
      {
        status: employee.status,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response?.data?.data?.user;
  }
);

// Update an existing employee
export const updateEmployee = createAsyncThunk(
  "employee/updateEmployee",
  async (employeeData) => {
    const { id, ...data } = employeeData;
    const response = await axios.patch(`${apiUrl}/users/${id}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response?.data?.data?.user;
  }
);

// Delete an employee
export const deleteEmployee = createAsyncThunk(
  "employee/deleteEmployee",
  async (employeeId) => {
    await axios.delete(`${apiUrl}/users/${employeeId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return employeeId;
  }
);

// Fetch all departments
export const fetchDepartments = createAsyncThunk(
  "employee/fetchDepartments",
  async () => {
    const response = await axios.get(`${apiUrl}/departments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data.departments;
  }
);

export const updateDepartment = createAsyncThunk(
  "employee/fetchDepartments",
  async ({ departmentId, description }) => {
    const response = await axios.patch(
      `${apiUrl}/departments/${departmentId}`,
      { description },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.data.departments;
  }
);
export const deleteDepartment = createAsyncThunk(
  "employee/fetchDepartments",
  async (departmentId) => {
    const response = await axios.delete(
      `${apiUrl}/departments/${departmentId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.data.departments;
  }
);

// Fetch designations for a specific department
export const fetchDesignations = createAsyncThunk(
  "employee/fetchDesignations",
  async (departmentId) => {
    const response = await axios.get(
      `${apiUrl}/designations/department/${departmentId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.data.designations;
  }
);

// Add a new employee
export const addEmployee = createAsyncThunk(
  "employee/addEmployee",
  async (employeeData) => {
    const response = await axios.post(`${apiUrl}/users`, employeeData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data.user;
  }
);

const employeeSlice = createSlice({
  name: "employee",
  initialState: {
    employees: [],
    departments: [],
    designations: [],
    status: "idle",
    error: null,
  },
  reducers: {
    setDesignations: (state, action) => {
      state.designations = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.employees = action.payload;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.departments = action.payload;
      })
      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.designations = action.payload;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.employees.push(action.payload);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.employees.findIndex(
          (emp) => emp._id === action.payload._id
        );
        if (index !== -1) {
          state.employees[index] = action.payload;
        }
      })
      .addCase(updateEmployeeStatus.fulfilled, (state, action) => {
        const index = state.employees.findIndex(
          (emp) => emp._id === action.payload._id
        );
        if (index !== -1) {
          state.employees[index].status = action.payload.status;
        }
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter(
          (emp) => emp._id !== action.payload
        );
      })
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(
          (dept) => dept._id !== action.payload
        );
      })
      .addCase(updateDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(
          (dept) => dept._id !== action.payload
        );
      });
  },
});

export const { setDesignations } = employeeSlice.actions;
export default employeeSlice.reducer;
