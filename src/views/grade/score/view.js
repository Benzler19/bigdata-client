import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Row } from "reactstrap"
import { Loading } from "../../../component/customComponent"
import {
  GradeModel,
  TitleModel,
  SchoolModel,
  YearClassModel,
  ClassroomModel,
}
  from "../../../models/base"
const grade_model = new GradeModel()
const title_model = new TitleModel()
const school_model = new SchoolModel()
const year_class_model = new YearClassModel()
const classroom_model = new ClassroomModel()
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
      let grade = await grade_model.getGradeBy()
      let school = await school_model.getSchoolBy()
      let year_class = await year_class_model.getYearClassBy()
      let classroom = await classroom_model.getClassroomBy()
      let titleData = await title_model.getTitleBy()
      const group_data = grade.data.reduce((result, item) => {
        const {
          classroom_name,
          classroom_table_uuid,
          academic_year_name,
          academic_year_term,
          school_table_uuid,
          school_name
        } = item
        const exist_item = result.find(
          (group) =>
            group.academic_year_name === academic_year_name && group.academic_year_term === academic_year_term 
            && group.classroom_table_uuid === classroom_table_uuid 
        )
        if (!exist_item) {
          result.push({
            classroom_name,
            classroom_table_uuid,
            academic_year_name,
            academic_year_term,
            school_table_uuid,
            school_name
          })
        }
        return result
      }, [])
      this.setState({
        enumProgram: titleData.eNum.enum_program,
        grade: group_data,
        school: school.data,
        year_class: year_class.data,
        classroom: classroom.data,
      })
      this.state.loading = false
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await grade_model.deleteGradeById({
              grade_table_uuid: code,
            })
            if (res.require) {
              Swal.fire({
                title: "ลบรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this._fetchData();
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
      }
    )
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  formatDate = (rowData) => {
    const createDate = new Date(rowData.create_date);
    createDate.setUTCHours(createDate.getUTCHours() + 7);
    const createYear = createDate.getFullYear();

    return createYear;
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/grade/score/detail-student/${event.data.classroom_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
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
      </div>
    )

    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/grade/score/detail-student/${this.state.idSet}`)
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

    const ftProgram = (rowData) => {
      let nameProgram = "";
      this.state.enumProgram.forEach((e) => {
        if (rowData.program == e.id) {
          nameProgram = e.name;
        }
      });
      return nameProgram;
    };

    return (
      <>
        <Loading show={this.state.loading} />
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
                ผลคะแนนสอบ
              </Typography>
            </Breadcrumbs>
            <Card title="ผลคะแนนสอบ" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.grade}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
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
                  <Column field="school_name" sortable header="โรงเรียน"></Column>
                  {/* <Column field="year_class_name" sortable header="ระดับชั้น"></Column> */}
                  <Column field="classroom_name" sortable header="ห้อง"></Column>
                  {/* <Column field={ftProgram} header="แผนการเรียน"></Column> */}
                  {/* <Column field="academic_year_name" sortable header="ปีการศึกษา"></Column>
                  <Column field="academic_year_term" sortable header="ปีการศึกษา"></Column> */}
                  <Column
                    header="ปีการศึกษา"
                    sortable
                    body={(rowData) => `${rowData.academic_year_name}/${rowData.academic_year_term}`}
                  />
                  <Column
                    field=""
                    header=""
                    body={(rowData) => (
                      <div>
                        <Button
                          label="รายละเอียด"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "2rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.props.history.push(`/grade/score/detail-student/${rowData.classroom_table_uuid}`)
                            this.setState({ idSet: rowData.classroom_table_uuid })
                            // this.setState({ idSet1: rowData.year_class_table_uuid })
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
      </>
    )
  }
}

export default ViewComponent
