import React from "react"
import { Link } from "react-router-dom"
import { Card, InputText, DataTable, Column } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { LogLoginModel } from "../../../models"
import { Loading } from "../../../component/customComponent"

const log_login_model = new LogLoginModel()

class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loginLogs: [],
      loading: true,
      error: null,
      global_filter: "",
      pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
      },
      selectedProduct: null,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  
  _fetchData = (page = 1, pageSize = this.state.pagination.pageSize) => {
    this.setState({ loading: true }, async () => {
      try {
        // console.log("เริ่มการโหลดข้อมูล...")
        const offset = (page - 1) * pageSize
        
        // Retrieve school_table_uuid from localStorage
        const sessionUser = JSON.parse(localStorage.getItem("session-user") || "{}")
        const school_table_uuid = sessionUser?.school_table_uuid || null
        const user_table_uuid = sessionUser?.user_table_uuid || null
        // console.log("User's school_table_uuid from localStorage:", school_table_uuid)
        
        // Fetch all logs without filtering on the backend
        const params = { 
          limit: pageSize, 
          offset 
        }
        
        const loginLogsData = await log_login_model.getLogLoginBy(params)
        
        // console.log("ข้อมูลการเข้าสู่ระบบที่ได้รับ (ก่อนกรอง):", loginLogsData)
        
        if (!loginLogsData || !loginLogsData.data) {
          console.error("ไม่พบข้อมูลการเข้าสู่ระบบ หรือข้อมูลไม่ถูกต้อง")
          this.setState({ 
            error: "ไม่สามารถโหลดข้อมูลการเข้าสู่ระบบได้", 
            loading: false 
          })
          return
        }
        
        // Filter logs on the frontend
        let filteredLogs = loginLogsData.data || []
        
        // ผู้ใช้ที่มี school_table_uuid เป็น 'ecaca4ed-16f3-4985-93b6-8da669a53c7d' 
        // สามารถเห็นข้อมูลทั้งหมด ยกเว้นของ role_id = '9ab1253a-d13d-4566-92e7-5ea00d58d8f1'
        if (school_table_uuid === "ecaca4ed-16f3-4985-93b6-8da669a53c7d") {
          filteredLogs = filteredLogs.filter(log => log.role_id !== "7")
          // console.log("ข้อมูลหลังกรองสำหรับ admin (ไม่รวม role_id ที่กำหนด):", filteredLogs)
        }
        // ผู้ใช้อื่นๆ เห็นเฉพาะข้อมูลของ school_table_uuid ของตัวเอง
        else if (school_table_uuid && school_table_uuid !== "ecaca4ed-16f3-4985-93b6-8da669a53c7d") {
          filteredLogs = filteredLogs.filter(log => log.school_table_uuid === school_table_uuid)
          // console.log("ข้อมูลหลังกรองสำหรับ school_table_uuid:", filteredLogs)
        } else {
          // console.log("ไม่มีการกรอง (แสดงข้อมูลทั้งหมด)")
        }

        this.setState({
          loginLogs: filteredLogs,
          loading: false,
          pagination: {
            ...this.state.pagination,
            current: page,
            pageSize,
            total: filteredLogs.length, // Use filtered length for pagination
          },
        })
      } catch (error) {
        console.error("เกิดข้อผิดพลาดในการโหลดข้อมูล:", error)
        this.setState({ 
          error: "เกิดข้อผิดพลาดในการโหลดข้อมูล", 
          loading: false 
        })
      }
    })
  }

  onPageChange = (event) => {
    const { first, rows } = event
    const page = first / rows + 1
    this._fetchData(page, rows)
  }

  formatDateTime = (dateTime) => {
    if (!dateTime) return "-"
    const date = new Date(dateTime)
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  render() {
    const { permission_view } = this.props.PERMISSION || { permission_view: "0" }
    
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className="border-round-3xl p-inputtext-sm"
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    )
    
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div">ประวัติการเข้าสู่ระบบ</Typography>
        </Breadcrumbs>
        <Card title="ประวัติการเข้าสู่ระบบ" className="mt-1">
          {this.state.error && (
            <div className="p-3 bg-red-100 text-red-700 mb-3 rounded">
              {this.state.error}
            </div>
          )}
          
          <DataTable
            value={this.state.loginLogs}
            paginator
            rows={this.state.pagination.pageSize}
            rowsPerPageOptions={[10, 20, 30, 50]}
            first={(this.state.pagination.current - 1) * this.state.pagination.pageSize}
            totalRecords={this.state.pagination.total}
            onPage={this.onPageChange}
            selectionMode={permission_view === "1" ? "single" : null}
            selection={this.state.selectedProduct}
            onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
            header={header}
            globalFilter={this.state.global_filter}
            size="small"
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบประวัติการเข้าสู่ระบบ"
          >
            <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1} />
            <Column field="school_name" header="School Name" sortable />
            <Column field="username" header="ชื่อผู้ใช้" sortable />
            <Column field="role_name" header="ชื่อสิทธิ์" sortable />
            <Column 
              field="date_time" 
              header="วันที่เข้าสู่ระบบ" 
              sortable
              body={(rowData) => this.formatDateTime(rowData.date_time)}
            />
          </DataTable>
        </Card>
      </>
    )
  }
}

export default ViewComponent