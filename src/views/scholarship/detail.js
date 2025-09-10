import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea, Column, DataTable } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { ScholarshipModel, SchoolModel, YearClassModel, StudentInScholarshipModel, TitleModel } from "../../models/base";
const scholarship_model = new ScholarshipModel();
const school_model = new SchoolModel();
const year_class_model = new YearClassModel();
const title_model = new TitleModel();
const student_in_scholarship_model = new StudentInScholarshipModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      schoolData: [],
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
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: scholarship.data[0].school_table_uuid,
      });
      let studentInScholarshipData = await student_in_scholarship_model.getStudentInScholarshipBy({
        scholarship_table_uuid: code,
      });
      const { scholarship_table_uuid, scholarship_name, scholarship_type, school_table_uuid, receive, amount, total_amount, grant_date, owner, description } =
        scholarship.data[0];
      this.setState({
        yearClassData: yearClassData.data,
        schoolData: schoolData.data,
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
        studentInScholarshipData: studentInScholarshipData.data,
        eNumScholarshipType: titleData.eNum.enum_scholarship,
      });
    });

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
    this.setState({
      year_class: year_class.data,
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

  render() {
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/scholarship">
            ข้อมูลทุนการศึกษา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            ข้อมูลทุนการศึกษา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"ข้อมูลทุนการศึกษา"} className="shadow-3">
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
                            disabled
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
                            disabled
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
                            disabled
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
                          disabled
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
                <DataTable
                  value={this.state?.studentInScholarshipData}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="student_code" header="รหัสนักเรียน"></Column>
                  <Column field="first_name" header="ชื่อ"></Column>
                  <Column field="last_name" header="นามสกุล"></Column>
                  <Column field="year_class_name" header="ระดับชั้น"></Column>
                  <Column field="classroom_name" header="ห้องเรียน"></Column>
                </DataTable>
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
            <Link to="/scholarship">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default DetailComponent;
