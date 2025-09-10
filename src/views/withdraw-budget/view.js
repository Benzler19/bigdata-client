import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading, Enum } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { WithdrawBudgetModel } from "../../models/base"
import XLSX from "xlsx"
const withdraw_budget_model = new WithdrawBudgetModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let withdrawBudgetData = await withdraw_budget_model.getWithdrawBudgetBy()
      this.setState({
        withdrawBudgetData: withdrawBudgetData.data,
        eNumWithdrawBudgetType: Enum.enum_withdraw_budget_type,
        loading: false,
      })
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await withdraw_budget_model.deleteWithdrawBudgetById({
            withdraw_budget_table_uuid: code,
          })
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData()
            })
          } else {
            this.setState(
              {
                loading: false,
              },
              () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                })
              }
            )
          }
        })
    })
  }

  checkType = (rowData) => {
    var dataType = ""
    this.state.eNumWithdrawBudgetType.forEach((e) => {
      if (rowData.withdraw_budget_type == e.id) {
        dataType = e.name
      }
    })
    return dataType
  }

  onRowSelect = (event) => {
    this.props.history.push(`/withdraw-budget/detail/${event.data.withdraw_budget_table_uuid}`)
    this.setState({
      selectedProduct: event.data,
    })
  }
  exportExcel = async () => {
    console.log(this.state.withdrawBudgetData)
    this.setState({ loading: true }, async () => {
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["การเบิก โอนจ่าย แก้ไข เปลี่ยนแปลง งบประมาณ"], 
        ["ลำดับที่", "แผนงาน",  "ประเภทค่าใช้จ่าย", "โครงการ", "จำนวนเงิน", "งาน"]]
      this.state.withdrawBudgetData?.forEach((item, idx) => {
        let budget_type = (this.state.eNumWithdrawBudgetType.find((val) => item.withdraw_budget_type == val.id) || {}).name
        const row = [
          idx + 1,
          item.withdraw_budget_name,
          budget_type,
          item.withdraw_budget_project,
          item.withdraw_budget_count,
          item.withdraw_budget_education
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx")
      this.setState({ loading: false })
    })
  }

  formatCurrency = (value) => {
    return new Intl.NumberFormat('th-TH').format(value);
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    let items = []
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/withdraw-budget/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/withdraw-budget/update/${this.state.idSet}`)
        },
      })
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet)
        },
      })
    }
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
        <span style={{display:"flex"}}>
          <Link style={{ textDecoration: "none" }} to="/withdraw-budget/insert">
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "auto" }}
              className={""}
              label="เพิ่ม"
              severity="success"
              rounded
              size="small"
            />
          </Link>
          <Button
               type="submit"
               style={{ display: "flex", marginLeft: "1rem" }}
               className={""}
               label="Download Excel"
               severity="primary"
               rounded
               size="small"
              onClick={() => {
                this.exportExcel();
              }}
            />
        </span>
        ) : null}
      </div>
      // <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      //   <span className="p-input-icon-left">
      //     <i className="pi pi-search" />
      //     <InputText
      //       className={"border-round-3xl"}
      //       type="search"
      //       onInput={(e) => this.setState({ global_filter: e.target.value })}
      //       placeholder="Search..."
      //     />
      //   </span>
      //   <Button
      //     type="button"
      //     icon="pi pi-file-excel"
      //     className="p-button-link"
      //     label="download"
      //     variant="outlined"
      //     onClick={() => this.exportExcel()}
      //   />
      //   {permission_add === 1 ? (
      //     <span>
      //       <Link style={{ textDecoration: "none" }} to="/withdraw-budget/insert">
      //         <Button
      //           type="submit"
      //           style={{ display: "flex", marginLeft: "auto" }}
      //           className={""}
      //           label="เพิ่ม"
      //           severity="success"
      //           rounded
      //           size="small"
      //         />
      //       </Link>
      //     </span>
      //   ) : null}
      // </div>
    )

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.withdrawBudgetData ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                การเบิกโอนจ่ายแก้ไขเปลี่ยนแปลงงบประมาณ
              </Typography>
            </Breadcrumbs>
            <Card title="การเบิก โอนจ่าย แก้ไข เปลี่ยนแปลง งบประมาณ" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.withdrawBudgetData}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
                  onRowSelect={this.onRowSelect}
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column field="withdraw_budget_name" sortable header="แผนงาน"></Column>
                  <Column field={this.checkType} header="ประเภทรายจ่าย"></Column>
                  <Column sortable field="withdraw_budget_project" header="โครงการ/รายการ"></Column>
                  <Column sortable field="withdraw_budget_count" header="จำนวนเงินโอน(+/-)" body={(rowData) => this.formatCurrency(rowData.withdraw_budget_count)}></Column>
                  <Column sortable field="withdraw_budget_education" header="งาน"></Column>
                  <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (
                      <div>
                        <Menu model={items} popup ref={(el) => (this.menu = el)} id="popup_menu" />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event)
                            this.setState({
                              idSet: rowData.withdraw_budget_table_uuid,
                            })
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  />
                </DataTable>
              </Row>
            </Card>
          </>
        ) : null}
      </>
    )
  }
}

export default ViewComponent
