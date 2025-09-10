import React from "react";
import { Link } from "react-router-dom";
import { Card, Dropdown, InputText, InputTextarea, Button } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { ClassroomModel, StaffModel, TitleModel, YearClassModel, SchoolModel } from "../../models";
import { Col, FormGroup, Row } from "reactstrap";
const classroom_model = new ClassroomModel();
const year_class_model = new YearClassModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DatailComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let classroom = await classroom_model.getClassroomById({
        classroom_table_uuid: code,
      });
      let staff = await staff_model.getStaffBy();
      let titleData = await title_model.getTitleBy();
      let school = await school_model.getSchoolBy();
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: classroom.data[0].school_table_uuid,
      });
      const {
        classroom_table_uuid,
        classroom_name,
        classroom_code,
        staff_table_uuid,
        staff_table_uuid_2,
        school_table_uuid,
        program,
        description,
        year_class_table_uuid,
      } = classroom.data[0];

      this.setState({
        enumProgram: titleData.eNum.enum_program,
        staff: staff.data,
        school: school.data,
        classroom_table_uuid: classroom_table_uuid,
        classroom_name: classroom_name,
        year_class_table_uuid,
        classroom_code,
        staff_table_uuid,
        staff_table_uuid_2,
        school_table_uuid,
        program,
        description,
        yearClassData: yearClassData.data,
        loading: false,
      });
    });

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/classroom">
            ข้อมูลห้องเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลห้องเรียน
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลห้องเรียน"}>
          <Row>
            <Col md={6}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ชื่อห้องเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <InputText
                      type="text"
                      placeholder="ชื่อห้องเรียน"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.classroom_name || ""}
                      onChange={(e) => this.setState({ classroom_name: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.school}
                      onChange={(e) => {
                        this.checkSchoolYearClass(e.target.value);
                        this.setState({
                          school_table_uuid: e.target.value,
                        });
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      แผนการเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.program}
                      options={this.state.enumProgram}
                      onChange={(e) => {
                        this.setState({
                          program: e.target.value,
                        });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="เลือกแผนการเรียน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      รายละเอียด
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <div className="card flex justify-content-center">
                      <InputTextarea
                        type="text"
                        rows={5}
                        cols={30}
                        value={this.state.description || ""}
                        onChange={(e) =>
                          this.setState({
                            description: e.target.value,
                          })
                        }
                        disabled
                      />
                    </div>
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      รหัสห้อง
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <InputText
                      type="text"
                      placeholder="รหัสห้อง"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.classroom_code || ""}
                      onChange={(e) => this.setState({ classroom_code: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ชั้นเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <Dropdown
                      value={this.state.year_class_table_uuid}
                      onChange={(e) => {
                        this.setState({
                          year_class_table_uuid: e.target.value,
                        });
                      }}
                      options={this.state.yearClassData}
                      optionLabel="year_class_name"
                      optionValue="year_class_table_uuid"
                      placeholder="เลือกชั้นเรียน"
                      className=" p-inputtext-sm col-12 p-0"
                      style={{ height: "2.5rem" }}
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ครูประจำชั้น 1 <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <Dropdown
                      value={this.state.staff_table_uuid}
                      onChange={(e) => {
                        this.setState({ staff_table_uuid: e.target.value });
                      }}
                      options={this.state.staff}
                      optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                      optionValue="staff_table_uuid"
                      placeholder="ครูประจำชั้น"
                      className=" p-inputtext-sm col-12 p-0"
                      style={{ height: "2.5rem" }}
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ครูประจำชั้น 2
                    </label>
                  </FormGroup>
                </Col>
                <Col md={9}>
                  <FormGroup>
                    <Dropdown
                      value={this.state.staff_table_uuid_2}
                      onChange={(e) => {
                        this.setState({ staff_table_uuid_2: e.target.value });
                      }}
                      options={this.state.staff}
                      optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                      optionValue="staff_table_uuid"
                      placeholder="ครูประจำชั้น"
                      className=" p-inputtext-sm col-12 p-0"
                      style={{ height: "2.5rem" }}
                      filter
                      showClear
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        <div
          style={{
            display: "flex",
            justifyContent: "end",
          }}
        >
          <Button
            type="button"
            severity="secondary"
            className={"m-1"}
            label="ย้อนกลับ"
            onClick={() => this.props.history.goBack()}
          />
        </div>
      </>
    );
  }
}

export default DatailComponent;
