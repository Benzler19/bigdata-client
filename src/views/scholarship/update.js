import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea, PickList } from "primereact";
import { Loading } from "../../component/customComponent";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import {
  ScholarshipModel,
  SchoolModel,
  YearClassModel,
  StudentInScholarshipModel,
  StudentModel,
  ClassroomModel,
  TitleModel,
} from "../../models/base";
const scholarship_model = new ScholarshipModel();
const school_model = new SchoolModel();
const year_class_model = new YearClassModel();
const student_in_scholarship_model = new StudentInScholarshipModel();
const student_model = new StudentModel();
const classroom_model = new ClassroomModel();
const title_model = new TitleModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class UpdateComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      schoolData: [],
      source: [],
      target: [],
      checkSource: [],
      checkTarget: [],
      deleteSource: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let scholarship = await scholarship_model.getScholarshipById({
        scholarship_table_uuid: code,
      });
      let studentInScholar = await student_in_scholarship_model.getStudentInScholarshipBy({
        scholarship_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let studentData = await student_model.getStudentBy({
        school_table_uuid: scholarship.data[0].school_table_uuid,
      });
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: scholarship.data[0].school_table_uuid,
      });
      let target = studentInScholar.data;
      let checkTarget = studentInScholar.data;
      let checkSource = studentData.data;
      let source = studentData.data;
      target.forEach((item1) => {
        checkSource.forEach((item2) => {
          if (item1.student_table_uuid == item2.student_table_uuid) {
            const indexToRemove = source.indexOf(item2);
            source.splice(indexToRemove, 1);
          }
        });
      });
      const {
        scholarship_table_uuid,
        scholarship_name,
        scholarship_type,
        school_table_uuid,
        receive,
        amount,
        total_amount,
        grant_date,
        owner,
        description,
      } = scholarship.data[0];
      //   let titleData = await title_model.getTitleBy()
      //   if (schoolData.data.length == 1) {
      //     let year_class = await year_class_model.getYearClassBy({
      //       school_table_uuid: schoolData.data[0].school_table_uuid,
      //     })
      //     this.setState({
      //       year_class: year_class.data,
      //     })
      //   }
      this.setState({
        yearClassData: yearClassData.data,
        schoolData: schoolData.data,
        eNumScholarshipType: titleData.eNum.enum_scholarship,
        scholarship_table_uuid,
        scholarship_name,
        scholarship_type,
        school_table_uuid,
        receive,
        amount,
        total_amount,
        total: total_amount,
        grant_date,
        owner,
        description,
        checkSource,
        checkTarget,
        source,
        target,
        deleteSource: source,
        loading: false,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const ScholarshipObject = {
      scholarship_table_uuid: this.state.scholarship_table_uuid,
      scholarship_name: this.state.scholarship_name,
      scholarship_type: this.state.scholarship_type,
      school_table_uuid: this.state.school_table_uuid,
      receive: this.state.receive,
      amount: this.state.amount,
      total_amount: this.state.total_amount,
      grant_date: this.state.grant_date,
      owner: this.state.owner,
      description: this.state.description,
      deleteSource: this.state.deleteSource,
      target: this.state.target,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await scholarship_model.updateStudentInScholarshipById(ScholarshipObject);
          if (res.require) {
            Swal.fire({
              title: "แก้ไขรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack();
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

  calculateTotalAmount = (receive, amount) => {
    let total_amount = "";
    let total = "";
    if (receive && amount) {
      total_amount = receive * amount;
      total = total_amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,");
    }
    this.setState({
      total_amount,
      total,
    });
  };

  checkYearClass = async (item) => {
    let year_class = await year_class_model.getYearClassBy({
      school_table_uuid: item,
    });
    let studentData = await student_model.getStudentBy({
      school_table_uuid: item,
    });
    this.setState({
      year_class: year_class.data,
      source: studentData.data,
    });
  };

  checkSchoolYearClass = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      });
      this.setState({
        yearClassData: yearClassData.data,
      });
    });
  };

  checkClassroom = async (item) => {
    let classroom = await classroom_model.getClassroomBy({
      year_class_table_uuid: item,
    });
    this.setState({
      classroom: classroom.data,
    });
  };

  checkStudent = async (item) => {
    let student = await student_model.getStudentBy({
      classroom_table_uuid: item,
    });
    this.setState({
      student: student.data,
      source: student.data,
    });
  };

  _onChange = (event) => {
    this.setState({
      source: event.source,
      target: event.target,
      deleteSource: event.source,
    });
  };

  itemTemplate = (item) => {
    return (
      <div style={{ height: "1.5rem" }} className="p-0 p-picklist-item flex flex-wrap gap-2 align-items-center justify-content-between">
        {/* <span style={{ alignItems: "left" }}>{item.first_name+" "+item.last_name}</span> */}
        {/* <span style={{ display: "flex", marginLeft: "auto" }}>
          {item.first_name}
        </span> */}
        <span style={{ alignItems: "left" }}>{item.student_code}</span>
        <span style={{ alignItems: "left" }}>{item.first_name + " " + item.last_name}</span>
        <span style={{ alignItems: "left" }}>{item.year_class_name}</span>
        <span style={{ alignItems: "left" }}>{item.classroom_name}</span>
      </div>
    );
  };

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/scholarship">
            ข้อมูลทุนการศึกษา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลทุนการศึกษา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลทุนการศึกษา"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อทุนการศึกษา <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.scholarship_name || ""}
                        onChange={(e) => this.setState({ scholarship_name: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ประเภททุน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.scholarship_type}
                        options={this.state.eNumScholarshipType}
                        onChange={(e) => {
                          this.setState({
                            scholarship_type: e.target.value,
                          });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        จำนวนทุน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.receive || ""}
                        onChange={(e) => {
                          const input = e.target.value;
                          if (/^\d*$/.test(input)) {
                            this.setState({ receive: input });
                            this.calculateTotalAmount(input, this.state.amount);
                          }
                        }}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ทุนละ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.amount || ""}
                        onChange={(e) => {
                          const input = e.target.value;
                          if (/^\d*$/.test(input)) {
                            this.setState({ amount: input });
                            this.calculateTotalAmount(this.state.receive, input);
                          }
                        }}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <Row>
                      <Col md={3}>
                        <FormGroup>
                          <label htmlFor="locale-user" className="font-bold block mb-2">
                            รวมทั้งสิ้น <span style={{ color: "red" }}>*</span>
                          </label>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            value={this.state.total || ""}
                            onChange={(e) => {
                              this.setState({ total_amount: e.target.value });
                              this.calculateTotalAmount(this.state.receive, this.state.amount);
                            }}
                            required
                            disabled
                          />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup>
                          <label htmlFor="locale-user" className="font-bold block mb-2">
                            วันเดือนปีที่มอบทุน <span style={{ color: "red" }}>*</span>
                          </label>
                          <DatePicker
                            value={dateFormat.toFormat(this.state.grant_date, "DD/MM/YYYY")}
                            style={{ height: "2.5rem", width: "100%", backgroundColor: "white" }}
                            className="w-full p-inputtext-sm col-12"
                            calendar={thai}
                            locale={thai_th}
                            placeholder="วัน/เดือน/ปี"
                            sort
                            Single
                            onOpenPickNewDate={false}
                            monthYearSeparator="  |  "
                            showOtherDays
                            format="DD/MM/YYYY"
                            containerStyle={{
                              width: "100%",
                            }}
                            onChange={(e) => {
                              this.setState({
                                grant_date: e?.format?.("YYYY-MM-DD"),
                              });
                            }}
                            calendarPosition="bottom-center"
                            required={true}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup>
                          <label htmlFor="locale-user" className="font-bold block mb-2">
                            ผู้มอบทุน <span style={{ color: "red" }}>*</span>
                          </label>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            value={this.state.owner || ""}
                            onChange={(e) => this.setState({ owner: e.target.value })}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup>
                          <label htmlFor="locale-user" className="font-bold block mb-2">
                            โรงเรียน <span style={{ color: "red" }}>*</span>
                          </label>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={this.state.school_table_uuid}
                            options={this.state.schoolData}
                            onChange={(e) => {
                              this.setState({
                                school_table_uuid: e.target.value,
                              });
                              this.checkYearClass(e.target.value);
                              this.checkSchoolYearClass(e.target.value);
                            }}
                            optionLabel="school_name"
                            optionValue="school_table_uuid"
                            //showClear
                            placeholder="เลือกโรงเรียน"
                            required
                            filter
                            disabled={this.state.schoolData.length === 1}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) => this.setState({ description: e.target.value })}
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <Card title="นักเรียนที่ได้รับทุน" className="mt-4 shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ระดับชั้น
                        {/* <span style={{ color: "red" }}>*</span> */}
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_table_uuid}
                        options={this.state.yearClassData}
                        onChange={(e) => {
                          this.checkClassroom(e.target.value);
                          this.setState({ year_class_table_uuid: e.target.value });
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        //showClear
                        placeholder="เลือกระดับชั้น"
                        // required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ห้องเรียน
                        {/* <span style={{ color: "red" }}>*</span> */}
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.classroom_table_uuid}
                        options={this.state.classroom}
                        onChange={(e) => {
                          this.checkStudent(e.target.value);
                          this.setState({ classroom_table_uuid: e.target.value });
                        }}
                        optionLabel="classroom_name"
                        optionValue="classroom_table_uuid"
                        //showClear
                        placeholder="เลือกระดับห้องเรียน"
                        // required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <PickList
                      source={this.state.source}
                      target={this.state.target}
                      onChange={this._onChange}
                      sourceHeader="นักเรียนทั้งหมด"
                      targetHeader="นักเรียนที่เลือก"
                      sourceStyle={{ height: "300px" }}
                      targetStyle={{ height: "300px" }}
                      itemTemplate={this.itemTemplate}
                      sourceFilterPlaceholder="ชื่อนักเรียน"
                      targetFilterPlaceholder="ชื่อนักเรียน"
                      filter
                      filterBy="first_name"
                      showTargetControls={false}
                      showSourceControls={false}
                    />
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <div
            style={{
              display: "flex",
              marginTop: "2rem",
              justifyContent: "end",
            }}
          >
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/scholarship">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default UpdateComponent;
