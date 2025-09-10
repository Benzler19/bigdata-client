import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { Loading } from "../../../component/customComponent"
import dateFormat from "../../../utils/date-format"
import { AwardModel, TitleModel } from "../../../models/base"
import XLSX from "xlsx"
const award_model = new AwardModel()
const title_model = new TitleModel()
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
      // let { code } = this.props.match.params
      // let codeArray = code.split(',');
      // code = [codeArray]

      const { location } = this.props
      const { state } = location
      let code = state ? state.receivedData : null
      let codeArray = code.split(",")
      code = [codeArray]
      let award = await award_model.getAwardBy({
        uuids: code,
      })
      let titleData = await title_model.getTitleBy()
      this.setState({
        eNumAwardType: titleData.eNum.enum_award_school_type,
        award: award.data,
      })
      this.state.loading = false
    })
    exportExcel = async () => {
      this.setState({ loading: true }, async () => {
        const data = [
          ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
          ["ข้อมูลรางวัลสำนัก ฯ"], 
          ["ลำดับที่","รางวัลที่ได้รับ", "วัน เดือน ปี ที่ ได้ รับ", "สถานที่จัดกิจกรรม", "รายละเอียด"]]
        this.state.award?.forEach((item, idx) => {
          const row = [
            idx + 1,
            item.award_project_name,
            item.award_name,
            item.location,
            item.description,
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

  render() {
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(
            `/edu-office-reward/detail/${this.state.idSet}`
          )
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
        <Button
          type="button"
          icon="pi pi-file-excel"
          className="p-button-link"
          label="download"
          variant="outlined"
          onClick={() => this.exportExcel()}
        />
      </div>
    )

   

    const ftAwardType = (rowData) => {
      let nameType = ""
      this.state.eNumAwardType.forEach((e) => {
        if (parseInt(rowData.award_type) == e.id) {
          nameType = e.name
        }
      })
      return nameType
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.award ? (
          <>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
            >
              <Link
                style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
                to="/"
              >
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลรางวัลสำนัก ฯ
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลรางวัลสำนัก ฯ" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.award}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column
                    field="award_project_name"
                    header="ชื่อโครงการ"
                  ></Column>
                  <Column field="award_name" header="ชื่อรางวัล"></Column>
                  <Column
                    field={(option) =>
                      dateFormat.toFormat(`${option.award_day}`, "DD-MM-YYYY")
                    }
                    header="วันที่รับรางวัล"
                  ></Column>
                  <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (
                      <div>
                        <Menu
                          model={items}
                          popup
                          ref={(el) => (this.menu = el)}
                          id="popup_menu"
                        />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event)
                            this.setState({ idSet: rowData.award_table_uuid })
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
