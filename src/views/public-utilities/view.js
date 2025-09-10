import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import { Row } from "reactstrap"
import { PublicUtilitiesModel, TitleModel } from "../../models/base"
import XLSX from "xlsx";
const public_utilities_model = new PublicUtilitiesModel()
const title_model = new TitleModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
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
      let publicUtilitiesData = await public_utilities_model.getPublicUtilitiesBy()
      console.log('publicUtilitiesData', publicUtilitiesData)
      let titleData = await title_model.getTitleBy()
      this.setState({
        publicUtilitiesData: publicUtilitiesData.data,
        eNumPublicUtilitiesType: titleData.eNum.enum_public_utilities_type,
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
          const res = await public_utilities_model.deletePublicUtilitiesById({
            public_utilities_table_uuid: code,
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
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  ftEnumType = (item) => {
    let showEnum = ""
    this.state.eNumPublicUtilitiesType.map((e) => {
      if (e.id == item.public_util_type) {
        showEnum = e.name
      }
    })
    return showEnum
  }

  onRowSelect = (event) => {
    this.props.history.push(`/public-utilities/detail/${event.data.public_utilities_table_uuid}`)
    this.setState({
      selectedProduct: event.data,
    })
  }
  formatCurrency = (value) => {
    return new Intl.NumberFormat('th-TH').format(value);
  };
  

  exportExcel = async () => {
   
    this.setState({ loading: true }, async () => {
      const public_util_type = this.state.publicUtilitiesData?.filter(item => item.public_util_type === 1);
      const thaiMonth = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม", "รวม"];
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["ข้อมูลค่าสาธารนูปโภค "],
        ["เดือน", "งบประมาณ"]];
      this.state.publicUtilitiesData?.forEach((item, idx) => {
        const row = [
          thaiMonth[idx],
          // item.budget_jan,
          // item.budget_feb,
          // item.budget_mar,
          // item.budget_apr,
          // item.budget_may,
          // item.budget_jun,
          // item.budget_jul,
          // item.budget_aug,
          // item.budget_sep,
          // item.budget_oct,
          // item.budget_nov,
          // item.budget_dec,
          // item.total_cost,
        ];
        data.push(row);
      });
      // Create a new workbook
      var wscols = [
        {wch:20},
        {wch:25},
    ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      ws['!cols'] = wscols;
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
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
          <Link style={{ textDecoration: "none" }} to="/public-utilities/insert">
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
    )

    let items = []
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/public-utilities/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/public-utilities/update/${this.state.idSet}`)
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

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.publicUtilitiesData ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลค่าสาธารนูปโภค
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลค่าสาธารนูปโภค" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.publicUtilitiesData}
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
                  <Column field="school_name" header="ชื่อโรงเรียน" sortable></Column>
                  <Column field="fiscal_year" header="ปีงบประมาณ" sortable></Column>
                  <Column field={this.ftEnumType} header="ประเภทค่าสาธารนูปโภค" sortable></Column>
                  {/* <Column
                    // field={"total_cost"+" บาท"}
                    field={(option) => `${option.total_cost} บาท`}
                    header="ค่าใช้จ่ายทั้งสิ้น"
                    sortable
                  ></Column> */}
                  <Column field="budget" header="ค่าใช้จ่ายทั้งสิ้น" body={(rowData) => this.formatCurrency(rowData.total_cost)}></Column>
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
                            this.setState({ idSet: rowData.public_utilities_table_uuid })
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
