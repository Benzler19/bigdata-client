import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu, Dropdown, Dialog, } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { StudentModel, TitleModel, YearClassModel, ClassroomModel, } from "../../models/base"
import { UploadModel } from "../../models/upload";
const student_model = new StudentModel();
const title_model = new TitleModel();
const upload_model = new UploadModel();
const year_class_model = new YearClassModel()
const classroom_model = new ClassroomModel()
const check_school_table_uuid = localStorage.getItem("check_school_table_uuid");

class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      CheckStudent: false,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await student_model.getStudentBy({
        student_status: "5",
      });
      let titleData = await title_model.getTitleBy();
      if(
        check_school_table_uuid != "" && 
        check_school_table_uuid != null && 
        check_school_table_uuid != undefined && 
        check_school_table_uuid != "undefined" ){
        let yearClassData = await year_class_model.getYearClassBy({
          school_table_uuid: check_school_table_uuid
        })
        this.setState({
          yearClassData:yearClassData.data,
        })
      }
      this.setState({
        student: student.data,
        enumProgram: titleData.eNum.enum_program,
        loading: false,
      });
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await student_model.deleteStudentById({
            student_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.deleteFile(this.state.nameFileLoad);
              this._fetchData();
            });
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
                });
              }
            );
          }
        });
    });
  };
  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }

  downloadFile = async () => {
    let nameFile = this.state.nameFileLoad;
    const fileLoad = await upload_model.getUpload(nameFile);
  };

  deleteFile = async () => {
    let nameFile = this.state.nameFileLoad;
    const fileDalete = await upload_model.deleteUpload(nameFile);
  };
  
  handleProgram = (rowData) => {
    let nameProgram = "";
    this.state.enumProgram.forEach((e) => {
      if (rowData.program == e.id) {
        nameProgram = e.name;
      }
    });
    return nameProgram;
  };

  onRowSelect = (event) => {
    this.props.history.push(`/student-leaved/detail/${event.data.student_table_uuid}`);
    this.setState({
      selectedProduct: event.data,
    });
  };

  ftclassroom = (item) => {
    this.setState({}, async () => {
      let classroomData = await classroom_model.getClassroomBy({
        year_class_table_uuid: item,
      })
      this.setState({
        classroomData:classroomData.data,
      })
    })
  }

  fetchStudentData = () => {
    this.setState({}, async () => {
      const { year_class_table_uuid, classroom_table_uuid } = this.state;
      let dataToPass = {};
      dataToPass.student_status = "5";
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }
      if (classroom_table_uuid != "" && classroom_table_uuid != null) {
        dataToPass.classroom_table_uuid = classroom_table_uuid;
      }
      let student = await student_model.getStudentBy(dataToPass);
      this.setState({
        student: student.data,
      })
    })
  }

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
          />{
            check_school_table_uuid == "" || check_school_table_uuid == null || check_school_table_uuid == undefined || check_school_table_uuid == "undefined" ? 
            null : 
            <Button
              label="กรองข้อมูล"
              style={{ height: "2.5rem" }}
              className={" p-inputtext-sm ml-2"}
              icon="pi pi-search"
              severity="warning"
              onClick={(e) => this.setState({ CheckStudent: true })}
              // disabled={check_school_table_uuid == "" || check_school_table_uuid == null || check_school_table_uuid == undefined || check_school_table_uuid == "undefined"}
            />
          }
          <Dialog
            header="กรองรายชื่อนักเรียน"
            visible={this.state.CheckStudent}
            style={{ width: "30vw" }}
            onHide={() =>
              this.setState({
                CheckStudent: false,
              })
            }
          >
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <label className="font-bold block mb-2">ระดับชั้น</label>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-0 p-inputtext-sm  mr-2 col-12"}
                        value={this.state.year_class_table_uuid || ""}
                        onChange={(e) => {
                          this.setState({ 
                            year_class_table_uuid: e.target.value,
                            classroom_table_uuid: null
                          }); 
                          if (
                            e.target.value === "" ||
                            e.target.value === null ||
                            e.target.value === undefined ||
                            e.target.value === "undefined"
                          ) {
                            this.setState({ classroom_table_uuid: null });
                          }
                          this.ftclassroom(e.target.value)
                        }}
                        options={this.state.yearClassData}
                        optionLabel="year_class_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="year_class_table_uuid"
                        placeholder="ระดับชั้น"
                        showClear
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <label className="font-bold block mb-2">ห้องเรียน</label>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-0 p-inputtext-sm  mr-2 col-12"}
                        value={this.state.classroom_table_uuid || ""}
                        onChange={(e) => {
                          this.setState({ classroom_table_uuid: e.target.value });
                        }}
                        options={this.state.classroomData}
                        optionLabel="classroom_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="classroom_table_uuid"
                        placeholder="ห้องเรียน"
                        showClear
                        disabled={this.state.year_class_table_uuid == "" || this.state.year_class_table_uuid == null || this.state.year_class_table_uuid == undefined || this.state.year_class_table_uuid == "undefined"}
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <div
              style={{
                display: "flex",
                marginTop: "2rem",
                justifyContent: "end",
              }}
            >
              <Button
                type="submit"
                severity="success"
                className={"m-1"}
                label="บันทึก"
                onClick={(e) => {
                  this.setState({
                    CheckStudent: false,
                  });
                  this.fetchStudentData();
                }}
              />
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
                onClick={(e) =>{
                  this.setState({
                    CheckStudent: false,
                  })
                }}
              />
            </div>
          </Dialog>
        </span>
        <span></span>
      </div>
    );
    const { permission_delete, permission_edit, permission_view, permission_download } = this.props.PERMISSION
    let items = [];
    if (permission_download == "1" || (true && this.state.nameFileLoad)) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad);
        },
      });
    }
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/student-leaved/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/student-leaved/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const titleShowName = (rowData) => {
      var today = new Date();
      let pickdt = new Date(rowData.birthday);
      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      var sexShow = "";

      if (rowData.gender === "1") {
        if (years >= "15") {
          sexShow = "นาย";
        } else {
          sexShow = "เด็กชาย";
        }
      } else if (rowData.gender === "2") {
        if (years >= "15") {
          sexShow = "นางสาว";
        } else {
          sexShow = "เด็กหญิง";
        }
      } else if (rowData.gender === "3") {
        sexShow = "ไม่ระบุเพศ";
      }
      return sexShow;
    };

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.student ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลนักเรียนที่ออกไปแล้ว
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลนักเรียนที่ออกไปแล้ว" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.student}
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
                  <Column field={titleShowName} sortable header="คำนำหน้า"></Column>
                  <Column field="first_name" sortable header="ชื่อจริง"></Column>
                  <Column field="last_name" sortable header="นามสกุล"></Column>
                  <Column field="student_code" sortable header="รหัสนักเรียน"></Column>
                  <Column field="year_class_name" sortable header="ชั้นเรียน"></Column>
                  <Column field="classroom_name" sortable header="ห้องเรียน"></Column>
                  <Column field={this.handleProgram} sortable header="แผนการเรียน"></Column>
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
                            this.menu.toggle(event);
                            this.setState({
                              idSet: rowData.student_table_uuid,
                              parent_table_uuid: rowData.parent_table_uuid,
                              nameFileLoad: rowData.file_name,
                            });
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
    );
  }
}

export default ViewComponent;
