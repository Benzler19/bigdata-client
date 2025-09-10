import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  MultiSelect,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../../component/customComponent"
import {
  AssetModel,
  TitleModel,
  ReportInsuranceModel,
  SchoolGroupModel,
  SchoolModel
} from "../../../models/base"
import { UploadModel } from "../../../models/upload"
import { Row, Col } from "reactstrap"
import pdfMake from "pdfmake/build/pdfmake"
import pdfFonts from "pdfmake/build/vfs_fonts"
import XLSX from "xlsx"

pdfMake.vfs = pdfFonts.pdfMake.vfs
pdfMake.fonts = {
  Roboto: {
    normal: "Roboto-Regular.ttf",
    bold: "Roboto-Medium.ttf",
    italics: "Roboto-Italic.ttf",
    bolditalics: "Roboto-MediumItalic.ttf",
  },
  Sarabun: {
    normal: "Sarabun-Regular.ttf",
    bold: "Sarabun-Bold.ttf",
    italics: "Sarabun-Italic.ttf",
    bolditalics: "Sarabun-BoldItalic.ttf",
  },
  THSarabunNew: {
    normal: "THSarabunNew.ttf",
    bold: "THSarabunNew-Bold.ttf",
    italics: "THSarabunNew-Italic.ttf",
    bolditalics: "THSarabunNew-BoldItalic.ttf",
  },
  THSarabun: {
    normal: "THSarabun.ttf",
    bold: "THSarabun-Bold.ttf",
    italics: "THSarabun-Italic.ttf",
    bolditalics: "THSarabun-BoldItalic.ttf",
  },
}

const asset_model = new AssetModel()
const title_model = new TitleModel()
const report_insurance_model = new ReportInsuranceModel()
const upload_model = new UploadModel()
const schoolGroup_model = new SchoolGroupModel()
const school_model = new SchoolModel()

class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      selectedCustomers: [],
      schoolGroup: [],
      schoolGroup_select: "",
      school_select: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let insurance = await report_insurance_model.getReportInsuranceBy()
      let titleData = await title_model.getTitleBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
      this.setState({
        eNumAssetType: titleData.eNum.enum_asset_type,
        insurance: insurance.data,
        test: insurance.data[0],
        schoolGroup: schoolGroup.data,
      })
      this.state.loading = false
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
          const res = await report_insurance_model.deleteReportInsuranceById({
            insurance_table_uuid: code,
          })
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.deleteFile(this.state.nameFileLoad)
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



  checkSchoolGroup = async (e) => {
    try {
      let school = await school_model.getSchoolBy({
        data: e,
      })
      console.log("school", school);
      this.setState({
        selectSchool: school.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  _onSubmit = async (e) => {
    e.preventDefault()
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
    }

    try {
      let insurance = await report_insurance_model.getReportInsuranceBy({
        parcelObject,
      })
      this.setState(
        {
          insurance: insurance.data,
        },
        () => {
          // this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  downloadFile = async () => {
    let nameFile = this.state.nameFileLoad
    const fileLoad = await upload_model.getUpload(nameFile)
  }
  deleteFile = async () => {
    let nameFile = this.state.nameFileLoad
    const fileDalete = await upload_model.deleteUpload(nameFile)
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  exportExcel = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานประกันคุณภาพการศึกษา"], 
        ["ลำดับที่", "ชื่อรายงาน", "ปีที่ประกาศ", "สถานะ"],
      ]
      this.state.insurance?.forEach((item, idx) => {
        const row = [
          idx + 1,
          item.insurance_name,
          item.insurance_year,
          item.status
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
  imageToBase64 = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "Anonymous"
      img.onload = () => {
        const canvas = document.createElement("canvas")
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext("2d")
        ctx.drawImage(img, 0, 0)
        const dataURL = canvas.toDataURL("image/jpeg") // Change 'image/jpeg' to 'image/png' if your image format is PNG
        resolve(dataURL)
      }
      img.onerror = () => reject(new Error("Failed to load the image"))
      img.src = url
    })
  }

  onRowSelect = (event) => {
    this.props.history.push(
      `/report/insurance/detail/${event.data.insurance_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
    // this.exportPDF(this.state.asset);
    let itemsPDF = []
    if (this.state.file_name != "") {
      itemsPDF.push({
        label: "Download PDF1",
        icon: "",
        command: () => {
          this.exportPDF(this.state.file_name)
        },
      })
    }
    if (this.state.file_name != "") {
      itemsPDF.push({
        label: "Download PDF2",
        icon: "",
        command: () => {
          this.exportPDF(this.state.file_name)
        },
      })
    }
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search mr-2" />
          <InputText
            className={"border-round-3xl mr-2"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>

        <Menu
          model={itemsPDF}
          popup
          ref={(el_pdf) => (this.menu_pdf = el_pdf)}
          id="popup_menu_pdf"
        />
        <Button
          type="button"
          icon="pi pi-file-excel"
          className="p-button-link"
          label="Download Excel"
          variant="outlined"
          onClick={() => this.exportExcel()}
        />
        <span>
          <Link style={{ textDecoration: "none" }} to="/report/insurance/insert">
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
        </span>
      </div>
    )

    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_download,
    } = this.state
    let items = []
    if (permission_download == "1" || (true && this.state.nameFileLoad)) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad)
        },
      })
    }
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(
            `/report/insurance/detail/${this.state.idSet}`
          )
        },
      })
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/report/insurance/update/${this.state.idSet}`)
        },
      })
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet)
        },
      })
    }

    const ftAssetType = (rowData) => {
      let nameType = ""
      this.state.eNumAssetType.forEach((e) => {
        if (parseInt(rowData.asset_type) == e.id) {
          nameType = e.name
        }
      })
      return nameType
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.insurance ? (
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
                รายงาน SAR (Self Assessment Report)
              </Typography>
            </Breadcrumbs>
            <Row>
              <Col md={9}>
                <Card
                  title="รายงาน SAR (Self Assessment Report)"
                  className={"shadow-3"}
                >
                  <DataTable
                    value={this.state?.insurance}
                    tableStyle={{ minWidth: "50rem" }}
                    paginator
                    dataKey="insurance_table_uuid"
                    rowHover
                    selectionMode="single"
                    selection={this.state.selectedProduct}
                    onSelectionChange={(e) =>
                      this.setState({ selectedProduct: e.value })
                    }
                    onRowSelect={this.onRowSelect}
                    rows={10}
                    rowsPerPageOptions={[10, 20, 30, 50]}
                    header={header}
                    globalFilter={this.state.global_filter}
                    size="small"
                    className={"text-center"}
                  >
                    <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                    <Column field="insurance_name" header="ชื่อรายงาน"></Column>
                    <Column field="file_size" header="ขนาดไฟล์ (MB)"></Column>
                    <Column field="file_owner" header="เจ้าของไฟล์"></Column>
                    <Column field="status" header="สถานะ"></Column>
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
                              this.setState({
                                idSet: rowData.insurance_table_uuid,
                                nameFileLoad: rowData.file_name,
                              })
                            }}
                            aria-controls="popup_menu"
                            aria-haspopup
                          />
                        </div>
                      )}
                    />
                  </DataTable>
                </Card>
              </Col>
              <Col md={3}>
                <div className="card" style={{ padding: "1rem" }}>
                  <Card>
                    <form onSubmit={this._onSubmit}>
                      <MultiSelect
                        value={this.state.schoolGroup_select}
                        options={[
                          ...this.state.schoolGroup.map((option) => ({
                            label: option.school_group_name,
                            value: option.school_group_table_uuid,
                          })),
                        ]}
                        onChange={(e) => {
                          const selectedGroup = e.value === "all" ? "" : e.value
                          this.setState({
                            schoolGroup_select: selectedGroup,
                            school_select: "",
                            year_select: "",
                          })
                          this.checkSchoolGroup(selectedGroup)
                        }}
                        placeholder="กลุ่มโรงเรียน"
                        className="p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                        optionLabel="label"
                        optionValue="value"
                      />
                      <MultiSelect
                        value={this.state.school_select}
                        onChange={(e) => {
                          this.setState({
                            school_select: e.value,
                            year_select: "",
                          })
                          // this.checkAssetSchool(e.value)
                        }}
                        options={this.state.selectSchool}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        className="p-inputtext-sm col-12 p-0 my-1"
                        style={{ height: "2.5rem" }}
                        filter
                      />
                      <div
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        <Button
                          type=""
                          severity="info"
                          className="m-1"
                          label="ค้นหา"
                        />
                      </div>
                    </form>
                  </Card>
                </div>
              </Col>
            </Row>
          </>
        ) : null}
      </>
    )
  }
}

export default ViewComponent
