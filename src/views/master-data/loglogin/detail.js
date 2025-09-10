import React from "react"
import { Link } from "react-router-dom"
import { Card, DataTable, Column, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { LogLoginModel } from "../../../models"
import { Loading } from "../../../component/customComponent"

const log_login_model = new LogLoginModel()

class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loginLogs: [],
      loading: true,
      pagination: {
        current: 1,
        pageSize: 10, // Changed to match the default LIMIT
        total: 0, // Add total for pagination
      },
      global_filter: "",
    }
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (page = 1, pageSize = this.state.pagination.pageSize) => {
    this.setState({ loading: true }, async () => {
      try {
        const offset = (page - 1) * pageSize;
        const loginLogsData = await log_login_model.getLogLoginBy({ limit: pageSize, offset });

        this.setState({
          loginLogs: loginLogsData.data || [],
          loading: false,
          pagination: {
            ...this.state.pagination,
            current: page,
            pageSize,
            total: loginLogsData.total || loginLogsData.data.length, // Update total if backend provides it
          },
        });
      } catch (error) {
        console.error("Error fetching login logs:", error);
        this.setState({ loading: false });
      }
    });
  };

  onPageChange = (event) => {
    const { first, rows } = event;
    const page = first / rows + 1;
    this._fetchData(page, rows);
  };

  render() {
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl p-inputtext-sm"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    );

    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/permission">
            จัดการสิทธิ์การใช้งาน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            ประวัติการเข้าสู่ระบบ
          </Typography>
        </Breadcrumbs>
        <Card title="ประวัติการเข้าสู่ระบบ" className="shadow-3">
          <DataTable
            value={this.state.loginLogs}
            paginator
            rows={this.state.pagination.pageSize}
            rowsPerPageOptions={[10, 20, 30, 50]}
            first={(this.state.pagination.current - 1) * this.state.pagination.pageSize}
            totalRecords={this.state.pagination.total}
            onPage={this.onPageChange}
            header={header}
            globalFilter={this.state.global_filter}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบประวัติการเข้าสู่ระบบ"
          >
            <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
            <Column field="log_login_table_uuid" header="Log ID"></Column>
            <Column field="user_table_uuid" header="User ID"></Column>
            <Column field="school_table_uuid" header="School ID"></Column>
            <Column field="school_name" header="School Name"></Column>
            <Column field="username" sortable header="ชื่อผู้ใช้"></Column>
            <Column field="role_id" sortable header="รหัสสิทธิ์"></Column>
            <Column field="role_name" sortable header="ชื่อสิทธิ์"></Column>
            <Column 
              field="date_time" 
              sortable 
              header="วันที่เข้าสู่ระบบ"
              body={(rowData) => this.formatDateTime(rowData.date_time)}
            ></Column>
          </DataTable>
        </Card>
      </>
    );
  }
}

export default Detail