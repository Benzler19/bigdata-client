import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  Checkbox,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Row } from "reactstrap";
import {
  CumulativeModel,
  SchoolModel,
  TitleModel,
  StaffModel,
  ClassroomModel,
  StudentModel
} from "../../models/base";
const cumulative_model = new CumulativeModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const classroom_model = new ClassroomModel();
const student_model = new StudentModel();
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let cumulative = await cumulative_model.getCumulativeById({
        cumulative_table_uuid: code,
      });
      let student = await student_model.getStudentBy()
      let classroom = await classroom_model.getClassroomBy()
      let titleData = await title_model.getTitleBy();
      let schoolData = await school_model.getSchoolBy();
      const {
        cumulative_table_uuid,
        school_table_uuid,
        student_table_uuid,
        classroom_table_uuid,
        hobby,
        responsibility_first,
        responsibility_second,
        height,
        weight,
        disease,
        family_improve_first,
        family_improve_second,
        learning,
        person_good,
        spcoety_good,
        desired_career,
        beacause,
        environment,
        world_about,
        world_school,
        world_me,
        world_here,
        me_about,
        problum,
      } = cumulative.data[0];
      this.setState({
        student: student.data,
        classroom: classroom.data,
        eNumFirst: titleData.eNum.enum_cumulative_first,
        eNumSecond: titleData.eNum.enum_cumulative_second,
        eNumThird: titleData.eNum.enum_cumulative_third,
        eNumFourt: titleData.eNum.enum_cumulative_fourt,
        eNumsFif: titleData.eNum.enum_cumulative_fif,
        eNumSix: titleData.eNum.enum_cumulative_six,
        eNumSeven: titleData.eNum.enum_cumulative_seven,
        schoolData: schoolData.data,
        cumulative_table_uuid,
        cumulative: cumulative.data,
        school_table_uuid,
        student_table_uuid,
        classroom_table_uuid,
        hobby,
        weight,
        height,
        disease,
        responsibility_first,
        responsibility_second,
        family_improve_first,
        family_improve_second,
        learning,
        person_good,
        spcoety_good,
        desired_career,
        beacause,
        environment,
        world_about,
        world_school,
        world_me,
        world_here,
        me_about,
        problum,
      });
      this.state.loading = false
    });
  _onSubmit = (e) => {
    e.preventDefault();
    const cumulativeObject = {
      school_table_uuid: this.state.school_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      hobby: this.state.hobby,
      weight: this.state.weight,
      height: this.state.height,
      disease: this.state.disease,
      responsibility_first: this.state.responsibility_first,
      responsibility_second: this.state.responsibility_second,
      family_improve_first: this.state.family_improve_first,
      family_improve_second: this.state.family_improve_second,
      learning: this.state.learning,
      person_good: this.state.person_good,
      spcoety_good: this.state.spcoety_good,
      desired_career: this.state.desired_career,
      because: this.state.because,
      environment: this.state.environment,
      world_about: this.state.world_about,
      world_school: this.state.world_school,
      world_me: this.state.world_me,
      world_here: this.state.world_here,
      me_about: this.state.me_about,
      problum: this.state.problum,
      cumulative_table_uuid: this.state.cumulative_table_uuid,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await cumulative_model.updateCumulativeById(cumulativeObject);
            if (res.require) {
              Swal.fire({
                title: "อัพเดทรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.props.history.goBack();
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
                  });
                }
              );
            }
          })
      }
    );
  };

  checkSchool = (item) => {
    this.setState({}, async () => {
      let classroom = await classroom_model.getClassroomBy({
        school_table_uuid: item,
      })
      this.setState({
        classroom: classroom.data,
      })
    })
  }

  checkStudent = (item) => {
    this.setState({}, async () => {
      let student = await student_model.getStudentBy({
        classroom_table_uuid: item,
      })
      this.setState({
        student: student.data,
      })
    })
  }


  render() {
    return (
      <>
        <Loading show={this.state.loading} />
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/cumulative"
          >
            ข้อมูลเกณฑ์การประเมิน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลสินทรัพย์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"เพิ่มข้อมูลระเบียนสะสม"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        โรงเรียน
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value })
                          this.checkSchool(e.target.value)
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ห้องเรียน
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.classroom_table_uuid}
                        options={this.state.classroom}
                        onChange={(e) =>{
                          this.setState({ classroom_table_uuid: e.target.value })
                          this.checkStudent(e.target.value)
                        }}
                        optionLabel="classroom_name"
                        optionValue="classroom_table_uuid"
                        //showClear
                        placeholder="เลือกห้องเรียน"
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        นักเรียน
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.student_table_uuid}
                        options={this.state.student}
                        onChange={(e) =>
                          this.setState({ student_table_uuid: e.target.value })
                        }
                        optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                        optionValue="student_table_uuid"
                        //showClear
                        placeholder="เลือกนักเรียน"
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <hr />
            {/* -------------------------------- input 1 ---------------------------------- */}
            <Row>
              <h4>ด้านสุขภาพ</h4>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        งานอดิเรกของข้าพเจ้า
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.hobby || ""}
                        onChange={(e) =>
                          this.setState({ hobby: e.target.value })
                        }
                        placeholder="งานอดิเรก"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        น้ำหนัก
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.weight || ""}
                        onChange={(e) =>
                          this.setState({ weight: e.target.value })
                        }
                        placeholder="น้ำหนัก"

                      />
                    </FormGroup>
                  </Col>

                  <Col md={6}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ส่วนสูง
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.height || ""}
                        onChange={(e) =>
                          this.setState({ height: e.target.value })
                        }
                        placeholder="ส่วนสูง"

                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <label
                  htmlFor="locale-user"
                  className="font-bold block mb-2"
                >
                  โรคประจำตัว
                </label>
                <FormGroup className="mt-3">
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.disease || ""}
                    onChange={(e) =>
                      this.setState({ disease: e.target.value })
                    }
                    placeholder="โรคประจำตัว"

                  />
                </FormGroup>
              </Col>
            </Row>
            {/* -------------------------------- end input 1 ---------------------------------- */}

            <hr />
            {/* -------------------------------- checkbox 1 ---------------------------------- */}
            <Row>
              <h4 className="mt-4">ด้านสิ่งแวดล้อมโรงเรียนและทางบ้าน</h4>
              <Row>
                <Col md={12}>
                  <Row>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mt-3"
                    >
                      หน้าที่รับผิดชอบภายในบ้านที่ทำนอกเหนือการเรียน
                    </label>
                    <Col md={1}>
                      <FormGroup className="mt-3">
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2 mt-4"
                        >
                          ข้อที่ 1
                        </label>
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <FormGroup className="mt-3">
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.responsibility_first || ""}
                          onChange={(e) =>
                            this.setState({ responsibility_first: e.target.value })
                          }
                          placeholder="ข้อที่ 1"

                        />
                      </FormGroup>
                    </Col>
                    <Col md={1}>
                      <FormGroup className="mt-3">
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2 mt-4"
                        >
                          ข้อที่ 2
                        </label>
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <FormGroup className="mt-3">
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.responsibility_second || ""}
                          onChange={(e) =>
                            this.setState({ responsibility_second: e.target.value })
                          }
                          placeholder=" ข้อที่ 2"

                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Col md={12}>
                <Row className="mt-4">
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        โรงเรียนของข้าพเจ้า
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.world_about}
                        options={this.state.eNumFirst}
                        onChange={(e) => {
                          this.setState({ world_about: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="โรงเรียนของข้าพเจ้า"

                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        บรรยากาศในโรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.world_school}
                        options={this.state.eNumSecond}
                        onChange={(e) => {
                          this.setState({ world_school: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="บรรยากาศในโรงเรียน"

                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        บรรยากาศของบ้านข้าพเจ้า
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.world_me}
                        options={this.state.eNumThird}
                        onChange={(e) => {
                          this.setState({ world_me: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="บรรยากาศของบ้านข้าพเจ้า"

                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            {/* -------------------------------- end checkbox 1 ---------------------------------- */}
            {/* -------------------------------- input 2 ---------------------------------- */}
            <Row>
              <Col md={4}>
                <FormGroup className="mt-3">
                  <label
                    htmlFor="locale-user"
                    className="font-bold block mb-2 mt-4"
                  >
                    สิ่งที่ข้าพเจ้าอยากให้ครอบครัวของข้าพเจ้าปรับปรุง
                  </label>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup className="mt-4">
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.family_improve_first || ""}
                    onChange={(e) =>
                      this.setState({ family_improve_first: e.target.value })
                    }
                    placeholder="ข้อที่ 1"

                  />
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup className="mt-4">
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.family_improve_second || ""}
                    onChange={(e) =>
                      this.setState({ family_improve_second: e.target.value })
                    }
                    placeholder="ข้อที่ 2"

                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup className="mt-3">
                  <label
                    htmlFor="locale-user"
                    className="font-bold block mb-2 mt-4"
                  >
                    ปัจจุบันข้าพเจ้า
                  </label>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0 mt-3"}
                    value={this.state.environment}
                    options={this.state.eNumFourt}
                    onChange={(e) => {
                      this.setState({ environment: e.target.value });
                    }}
                    optionLabel="name"
                    optionValue="id"
                    //showClear
                    placeholder="ปัจจุบันข้าพเจ้า"

                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup className="mt-3">
                  <label
                    htmlFor="locale-user"
                    className="font-bold block mb-2 mt-4"
                  >
                    สาเหตุของปัญหาการเรียน
                  </label>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup className="mt-3">
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.learning || ""}
                    onChange={(e) =>
                      this.setState({ learning: e.target.value })
                    }
                    placeholder="สาเหตุปัญหาการเรียน"

                  />
                </FormGroup>
              </Col>
            </Row>
            <hr />

            <h4 className="mt-4">เกี่ยวกับสุขภาพจิตและค่านิยม</h4>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={2}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2 mt-4"
                      >
                        ข้ารู้สึกว่าโลกนี้
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0 mt-3"}
                        value={this.state.world_here}
                        options={this.state.eNumsFif}
                        onChange={(e) => {
                          this.setState({ world_here: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="ข้ารู้สึกว่าโลกนี้"

                      />
                    </FormGroup>

                  </Col>
                  <Col md={2}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2 mt-4"
                      >
                        ข้าพเจ้ารู้สึกว่าตัวเอง
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0 mt-3"}
                        value={this.state.me_about}
                        options={this.state.eNumSix}
                        onChange={(e) => {
                          this.setState({ me_about: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="ข้าพเจ้ารู้สึกว่าตัวเอง"

                      />
                    </FormGroup>
                  </Col>

                </Row>
              </Col>
              <Col md={3}>
                <FormGroup className="mt-3">
                  <label
                    htmlFor="locale-user"
                    className="font-bold block mb-2"
                  >
                    ข้าพเจ้าคิดว่าคนที่ดีควรมีลักษณะ
                  </label>
                </FormGroup>
              </Col>
              <Col md={9}>
                <FormGroup className="mt-3">
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.person_good || ""}
                    onChange={(e) =>
                      this.setState({ person_good: e.target.value })
                    }
                    placeholder="ลักษณะ"

                  />
                </FormGroup>
              </Col>
              <Col md={3}>
                <FormGroup>
                  <label
                    htmlFor="locale-user"
                    className="font-bold block mb-2"
                  >
                    ข้าพเจ้าคิดว่าสังคมที่ดีควรมีลักษณะ
                  </label>
                </FormGroup>
              </Col>
              <Col md={9}>
                <FormGroup >
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.spcoety_good || ""}
                    onChange={(e) =>
                      this.setState({ spcoety_good: e.target.value })
                    }
                    placeholder="ลักษณะ"

                  />
                </FormGroup>
              </Col>
            </Row>
            <hr />
            <h4 className="mt-4">เป้าหมายของชีวิตในอนาคต</h4>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={2}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2 mt-4"
                      >
                        ข้าพเข้าอยากประกอบอาชีพ
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.desired_career || ""}
                        onChange={(e) =>
                          this.setState({ desired_career: e.target.value })
                        }
                        placeholder="อาชีพ"

                      />
                    </FormGroup>
                  </Col>
                  <Col md={1}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2 mt-4"
                      >
                        เพราะ
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={5}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.because || ""}
                        onChange={(e) =>
                          this.setState({ because: e.target.value })
                        }
                        placeholder="เพราะ"

                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <hr />
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ปัญหาที่ข้าพเจ้ากำลังประสบอยู่ในขณะนี้
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.problum}
                        options={this.state.eNumSeven}
                        onChange={(e) => {
                          this.setState({ problum: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="ปัญหาที่ข้าพเจ้ากำลังประสบอยู่ในขณะนี้"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            {/* -------------------------------- end input 2 ---------------------------------- */}
          </Card>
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
            />
            <Button
              type="button"
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={() => this.props.history.goBack()}
            />
          </div>
        </form>
      </>
    );
  }
}

export default UpdateComponent;
