import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  Dropdown,
  Dialog,
  MultiSelect,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import { Col, FormGroup, Input, Row } from "reactstrap";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading, Enum } from "../../component/customComponent";
import {
  StudentModel,
  TitleModel,
  YearClassModel,
  ClassroomModel,
  SchoolGroupModel,
  SchoolModel,
} from "../../models/base";
import { Tune } from "@mui/icons-material";
const student_model = new StudentModel();
const title_model = new TitleModel();
const year_class_model = new YearClassModel();
const classroom_model = new ClassroomModel();
const school_group_model = new SchoolGroupModel();
const school_model = new SchoolModel();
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
      group_year_class_select: null,
      abc: { data: [], require: true },
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await student_model.getStudentBy({
        student_status: "1",
      });
      let school_group = await school_group_model.getSchoolGroupBy();
      let school = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      if (
        check_school_table_uuid != "" &&
        check_school_table_uuid != null &&
        check_school_table_uuid != undefined &&
        check_school_table_uuid != "undefined"
      ) {
        let yearClassData = await year_class_model.getYearClassBy({
          school_table_uuid: check_school_table_uuid,
        });
        this.setState({
          yearClassData: yearClassData.data,
        });
      }
      let school_group_filter = school_group.data.filter((row)=>{
        return row.school_group_name != "สำนักศึกษา"
      })
      let school_filter = school.data.filter((row)=>{
        return row.school_name != "สำนักศึกษา"
      })
      this.setState({
        student: student.data,
        enumProgram: titleData.eNum.enum_program,
        school_group: school_group_filter,
        school: school_filter,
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
    this.props.history.push(`/student/detail/${event.data.student_table_uuid}`);
    this.setState({
      selectedProduct: event.data,
    });
  };

  ftschoolgroup = (item) => {
    this.setState({}, async () => {
      let school = await school_model.getSchoolBy({
        school_group_table_uuid: item,
      });
      this.setState({
        school: school.data,
      });
    });
  };

  ftschool = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      });
      this.setState({
        yearClassData: yearClassData.data,
      });
    });
  };


  ftclassroom = (item) => {
    this.setState({}, async () => {
      let classroomData = await classroom_model.getClassroomBy({
        year_class_table_uuid: item,
      });
      this.setState({
        classroomData: classroomData.data,
      });
    });
  };

  selectclassroomBygroup = (item) => {
    if (item) {
      let groupyearselect = [];
      item.map(async (item, rowIndex) => {
        let classroomData = await classroom_model.getClassroomBy({
          year_class_table_uuid: item,
        });
        groupyearselect.push(classroomData);
      });
      this.setState({ groupyearclassselectData: groupyearselect });
    }
  };

  // fetchStudentDataByGroup = ()=>{
  //   const abc = this.state.abc
  //   let temp = {};
  //   const yearclass = this.state.groupyearclassselectData
  //   // console.log(this.state.groupyearclassselectData)
  //   if(yearclass) yearclass.map(async (item)=>{
  //     let dataToPass = {};
  //     dataToPass.student_status = "1";
  //     dataToPass.year_class_table_uuid = item.data[0].year_class_table_uuid;
  //     let student = await student_model.getStudentBy(dataToPass);
  //     console.log(student)
  //     // this.setState({abc : {data: [...this.state.abc.data,...student.data]},require:this.state.abc.require && student.require },console.log(this.state.abc))

  //     // item.data.map((data)=>{
  //     //   console.log(data.year_class_table_uuid)
  //     // })
  //   })
  // }

  fetchStudentData = () => {
    this.setState({}, async () => {
      const {
        year_class_table_uuid,
        classroom_table_uuid,
        group_year_class_select,
        school_group_table_uuid,
        school_table_uuid
      } = this.state;
      let dataToPass = {};
      dataToPass.student_status = "1";
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }
      if (classroom_table_uuid != "" && classroom_table_uuid != null) {
        dataToPass.classroom_table_uuid = classroom_table_uuid;
      }
      if (group_year_class_select != "" && group_year_class_select != null) {
        dataToPass.group_year_class_select = group_year_class_select;
      }
      if (school_group_table_uuid != "" && school_group_table_uuid != null) {
        dataToPass.school_group_table_uuid = school_group_table_uuid;
      }
      if (school_table_uuid != "" && school_table_uuid != null) {
        dataToPass.school_table_uuid = school_table_uuid;
      }
      let student = await student_model.getStudentBy(dataToPass);
      this.setState({
        student: student.data,
      });
    });
  };

  showgender = () => {
    if (!this.state.loading) {
      const data = this.state.student;
      const male = data.filter((item) => item.gender === "1").length;
      const female = data.filter((item) => item.gender === "2").length;
      const _undefined = data.filter((item) => item.gender === " ").length;
      return (
        <>
          <span className={" p-inputtext-sm ml-2"}>ชาย : {male}</span>
          <span className={" p-inputtext-sm ml-2"}>หญิง : {female}</span>
          <span className={" p-inputtext-sm ml-2"}>รวม : {male + female}</span>
        </>
      );
    }
  };

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_add,
    } = this.props.PERMISSION;
    const student = this.state.student;
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            style={{ height: "2.5rem" }}
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
          {/* {check_school_table_uuid == "" ||
          check_school_table_uuid == null ||
          check_school_table_uuid == undefined ||
          check_school_table_uuid == "undefined" ? null : ( */}
          <Button
            label="กรองข้อมูล"
            style={{ height: "2.5rem" }}
            className={" p-inputtext-sm ml-2"}
            icon="pi pi-search"
            severity="warning"
            onClick={(e) => this.setState({ CheckStudent: true })}
            // disabled={check_school_table_uuid == "" || check_school_table_uuid == null || check_school_table_uuid == undefined || check_school_table_uuid == "undefined"}
          />
          {/* )} */}
          {/* {student.filter(item=>item.gender==='1').length} */}
          {this.showgender()}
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
                    <label className="font-bold block mb-2">
                      กลุ่มโรงเรียน
                    </label>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-0 p-inputtext-sm  mr-2 col-12"}
                        value={this.state.school_group_table_uuid || ""}
                        onChange={(e) => {
                          this.setState({
                            school_group_table_uuid: e.target.value,
                          });

                          this.ftschoolgroup(e.target.value);
                        }}
                        options={this.state.school_group}
                        optionLabel="school_group_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="school_group_table_uuid"
                        placeholder="กลุ่มโรงเรียน"
                        showClear
                        filter
                        disabled={check_school_table_uuid}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <label className="font-bold block mb-2">โรงเรียน</label>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-0 p-inputtext-sm  mr-2 col-12"}
                        value={this.state.school_table_uuid || ""}
                        onChange={(e) => {
                          this.setState({
                            school_table_uuid: e.target.value,
                          });
                         
                          this.ftschool(e.target.value);
                        }}
                        options={this.state.school}
                        optionLabel="school_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="school_table_uuid"
                        placeholder="โรงเรียน"
                        showClear
                        filter
                        // disabled={this.state.group_year_class_select != "" && this.state.group_year_class_select != null}
                      />
                    </FormGroup>
                  </Col>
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
                            classroom_table_uuid: null,
                          });
                          if (
                            e.target.value === "" ||
                            e.target.value === null ||
                            e.target.value === undefined ||
                            e.target.value === "undefined"
                          ) {
                            this.setState({ classroom_table_uuid: null });
                          }
                          this.ftclassroom(e.target.value);
                        }}
                        options={this.state.yearClassData}
                        optionLabel="year_class_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="year_class_table_uuid"
                        placeholder="ระดับชั้น"
                        showClear
                        disabled={
                          this.state.school_table_uuid == "" ||
                          this.state.school_table_uuid == null ||
                          this.state.school_table_uuid == undefined ||
                          this.state.school_table_uuid == "undefined" || this.state.group_year_class_select != "" &&
                          this.state.group_year_class_select != null
                        }
                       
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
                          this.setState({
                            classroom_table_uuid: e.target.value,
                          });
                        }}
                        options={this.state.classroomData}
                        optionLabel="classroom_name"
                        // optionLabel={(option) => {option.year_class_name}}
                        optionValue="classroom_table_uuid"
                        placeholder="ห้องเรียน"
                        showClear
                        disabled={
                          this.state.year_class_table_uuid == "" ||
                          this.state.year_class_table_uuid == null ||
                          this.state.year_class_table_uuid == undefined ||
                          this.state.year_class_table_uuid == "undefined"
                        }
                      />
                    </FormGroup>
                  </Col>

                  <Col md={12}>
                    <label className="font-bold block mb-2">
                      ระดับชั้นแบบกลุ่ม
                    </label>
                  </Col>
                  <Col md={12}>
                    <FormGroup>
                      <MultiSelect
                        value={this.state.group_year_class_select}
                        onChange={(e) => {
                          this.setState({ 
                            group_year_class_select: e.value,
                            year_class_table_uuid: "",
                            classroom_table_uuid: ""
                           });
                          this.selectclassroomBygroup(e.target.value);
                        }}
                        className={"p-0 p-inputtext-sm  mr-2 col-12"}
                        options={this.state.yearClassData}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        display="chip"
                        placeholder="เลือกระดับชั้น"
                        maxSelectedLabels={3}
                        showClear
                        disabled={
                          this.state.school_table_uuid == "" ||
                          this.state.school_table_uuid == null ||
                          this.state.school_table_uuid == undefined ||
                          this.state.school_table_uuid == "undefined" 
                        }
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
                  // this.fetchStudentDataByGroup();
                }}
              />
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
                onClick={(e) => {
                  this.setState({
                    CheckStudent: false,
                  });
                }}
              />
            </div>
          </Dialog>
        </span>
        {permission_add === 1 ? (
          <span>
            <Link style={{ textDecoration: "none" }} to="/student/insert">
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
        ) : null}
      </div>
    );
    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/student/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/student/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const titleShowName = (rowData) => {
      let year = new Date().getFullYear() + 543;
      let month = new Date().getMonth() + 1;
      let numOfDay = new Date().getDate();
      var today = new Date(year + "-" + month + "-" + numOfDay);
      let pickdt = new Date(rowData.birthday);
      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      var sexShow = "";

      if (rowData.gender === "1") {
        if (years >= 15) {
          sexShow = "นาย";
        } else {
          sexShow = "เด็กชาย";
        }
      } else if (rowData.gender === "2") {
        if (years >= 15) {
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
                ข้อมูลนักเรียนปัจจุบัน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลนักเรียนปัจจุบัน" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.student}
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
                  <Column
                    field=""
                    header="ลำดับ"
                    body={(row, idx) => idx.rowIndex + 1}
                  ></Column>
                  <Column
                    field="student_code"
                    sortable
                    header="รหัสนักเรียน"
                  ></Column>
                  <Column field={titleShowName} header="คำนำหน้า"></Column>
                  <Column
                    field="first_name"
                    sortable
                    header="ชื่อจริง"
                  ></Column>
                  <Column field="last_name" sortable header="นามสกุล"></Column>
                  <Column
                    field="year_class_name"
                    sortable
                    header="ชั้นเรียน"
                  ></Column>
                  <Column
                    field="classroom_name"
                    sortable
                    header="ห้องเรียน"
                  ></Column>
                  <Column
                    field={this.handleProgram}
                    header="แผนการเรียน"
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
                            this.menu.toggle(event);
                            this.setState({
                              idSet: rowData.student_table_uuid,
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
