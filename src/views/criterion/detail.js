import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu, Dropdown } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import { CriterionModel, SchoolModel, TitleModel, StaffModel, SubCriterionModel } from "../../models/base"
const criterion_model = new CriterionModel()
const sub_criterion_model = new SubCriterionModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class UpdateComponent extends React.Component {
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
      let { code } = this.props.match.params
      let criterion = await criterion_model.getCriterionBy({school_table_uuid:code})
      let title = await title_model.getTitleBy()
      let school = await school_model.getSchoolById({school_table_uuid: code })
      let{
        school_name
      } = school.data[0]
      this.setState({
        eNumCriterion:title.eNum.enum_criterion,
        criterion:criterion.data,
        school:school.data,
        school_name,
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
          const res = await criterion_model.deleteCriterionById({
            criterion_table_uuid: code,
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

  ftgrade = (rowData) => {
    let nameProgram = ""
    this.state.eNumCriterion.forEach((e) => {
      if (parseInt(rowData.criterion_grade) == e.id) {
        nameProgram = e.name
      }
    })
    return nameProgram
  }

  render() {
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/criterion/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/criterion/update/${this.state.idSet}`)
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
        <span>
          <Link style={{ textDecoration: "none" }} to={`/criterion/insert`}>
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

    
   

    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/criterion">
            ข้อมูลเกณฑ์การประเมิน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดเกณฑ์การประเมิน
          </Typography>
        </Breadcrumbs>
        <Card title={this.state.school_name}className="shadow-3"/>
        <Card title="เกณฑ์การประเมิน" className={"shadow-3 mt-3"}>
          <Row>
            <DataTable
              value={this.state?.criterion}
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
              <Column field="criterion_name" sortable header="คะแนน"></Column>
              <Column field={this.ftgrade} header="เกรด"></Column>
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
                          idSet: rowData.criterion_table_uuid,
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
        <div
          style={{
            display: "flex",
            marginTop: "1rem",
            justifyContent: "end",
          }}
        >
          <Link to="/criterion">
              <Button
                type=""
                severity="secondary"
                className={"m-1"}
                label="ย้อนกลับ"
              />
            </Link>
        </div>
      </>
    )
  }
}

export default UpdateComponent
