import React from "react";
import { Link } from "react-router-dom";
import {
  Card,
  Dropdown,
  InputText,
  DataTable,
  Column,
  InputTextarea,
  Button,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Enum, Loading } from "../../../component/customComponent";
import { Col, FormGroup, Row } from "reactstrap";
import {
  CurriculumModel,
  SubjectModel,
  SchoolModel,
  SubjectTransModel,
  ActivityModel
} from "../../../models";
const curriculum_model = new CurriculumModel();
const subject_model = new SubjectModel();
const activity_model = new ActivityModel();
const school_model = new SchoolModel();
const subject_trans_model = new SubjectTransModel();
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let curriculumData = await curriculum_model.getCurriculumById({
        curriculum_table_uuid: code,
      });
      let subjectTransData = await subject_trans_model.getSubjectTransBy({
        curriculum_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let activity_data = await activity_model.getActivityBy({ year_class_table_uuid: curriculumData.data[0].year_class_table_uuid })
      //add activityname
      subjectTransData.data.forEach((item) => {
        if (item.subject_name === undefined || item.subject_name == null || item.subject_name == "") {
          const activity_find = activity_data.data.find((value) => value.activity_table_uuid == item.subject_table_uuid)
          if (activity_find) {
            item.subject_code = activity_find.activity_code
            item.subject_name = activity_find.activity_name
          }
        }
      })
      const {
        curriculum_table_uuid,
        curriculum_name,
        learning_sub_group_name,
        program,
        school_name,
        school_table_uuid,
        curriculum_year,
        term,
      } = curriculumData.data[0];
      this.setState({
        deleteSource: this.state.source,
        subjectTransData: subjectTransData.data,
        curriculumData: curriculumData.data,
        enumProgram: Enum.enum_program,
        enumTerm: Enum.enum_term,
        schoolData: schoolData.data,
        curriculum_table_uuid,
        curriculum_name,
        learning_sub_group_name,
        program,
        school_name,
        school_table_uuid,
        curriculum_year,
        term,
        loading: false
      });
    });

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
            to="#"
            onClick={(e) => this.props.history.goBack()}
          >
            ข้อมูลหลักสูตรแผนการเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลหลักสูตรแผนการเรียน
          </Typography>
        </Breadcrumbs>
        <Card
          title={"รายละเอียดข้อมูลหลักสูตรแผนการเรียน"}
          className="shadow-3"
        >
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อหลักสูตร <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputTextarea
                      autoResize
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.curriculum_name || ""}
                      onChange={(e) =>
                        this.setState({
                          curriculum_name: e.target.value,
                        })
                      }
                      placeholder="เช่น โครงสร้างหลักสูตรชั้นปีหลักสูตรสถานศึกษา โรงเรียนปราสาทวิทยาคม พุทธศักราช 2565 ระดับชั้นมัธยมศึกษาปีที่ 6 (แผนการเรียศิลปะ - การงานอาชีพ)"
                      rows={8}
                      cols={30}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      แผนการเรียน <span style={{ color: "red" }}>*</span>
                    </label>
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
                      //showClear
                      placeholder="เลือกแผน"
                      required
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.schoolData}
                      onChange={(e) => {
                        this.setState({ school_table_uuid: e.target.value });
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      //showClear
                      placeholder="เลือกโรงเรียน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ปี จัดหลักสูตร <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.curriculum_year || ""}
                      onChange={(e) =>
                        this.setState({
                          curriculum_year: e.target.value,
                        })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ภาคการเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.term}
                      options={this.state.enumTerm}
                      onChange={(e) => {
                        this.setState({
                          term: e.target.value,
                        });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      placeholder="เลือกภาคการเรียน "
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        <Card title="รายละเอียดวิชาหลักสูตร" className="mt-4 shadow-3">
          <Row>
            <Col md={12}>
              <DataTable
                value={this.state?.subjectTransData}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column field="subject_code" header="รหัสวิชา"></Column>
                <Column field="subject_name" header="ชื่อวิชา"></Column>
                <Column field="credit" header="จำนวนหน่วยกิต"></Column>
              </DataTable>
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

export default DetailComponent;
