import React from "react";
import { Link} from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  PickList,
  InputTextarea
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Row } from "reactstrap";
import {
  CurriculumModel,
  SubjectModel,
  SchoolModel,
  YearClassModel,
  ActivityModel
} from "../../../models";
import { Loading,Enum } from "../../../component/customComponent";
const curriculum_model = new CurriculumModel();
const subject_model = new SubjectModel();
const activity_model = new ActivityModel();
const school_model = new SchoolModel();
const year_class_model = new YearClassModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class InsertComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      source: [],
      target: [],
      schoolData: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let schoolData = await school_model.getSchoolBy();

      
      if(schoolData.data.length == 1){
        let yearClassData = await year_class_model.getYearClassBy({
          school_table_uuid: schoolData.data[0].school_table_uuid,
        });
        this.setState({
          yearClassData: yearClassData.data,
          source:[],
        })
      }
      this.setState({
        schoolData: schoolData.data,
        school_table_uuid: (schoolData.data.length == 1 ? schoolData.data[0].school_table_uuid : ""),
        enumProgram: Enum.enum_program,
        enumTerm: Enum.enum_term,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const curriculumObject = {
      target: this.state.target,
      curriculum_name: this.state.curriculum_name,
      program: this.state.program,
      school_table_uuid: this.state.school_table_uuid,
      curriculum_year: this.state.curriculum_year,
      year_class_table_uuid: this.state.year_class_table_uuid,
      term: this.state.term,
      create_by: username,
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
          const res = await curriculum_model.insertCurriculumSchoolBudget(
            curriculumObject
          );
          if (res.require) {
            Swal.fire({
              title: "เพิ่มรายการแล้ว !",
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
        })}
    );
  };

  _onChange = (event) => {
    this.setState({
      source: event.source,
      target: event.target,
    });
  };

  itemTemplate = (item) => {
    return (
      <div
        style={{ height: "1.5rem" }}
        className="p-0 p-picklist-item flex flex-wrap gap-2 align-items-center justify-content-between"
      >
        <span style={{ alignItems: "left" }}>{item.subject_code}</span>
        <span style={{ display: "flex", marginLeft: "auto" }}>
          {item.subject_name}
        </span>
      </div>
    );
  };

  checkSchoolYearClass = (item) => {
    this.setState({ loading: true }, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item
      });
      this.setState({
        yearClassData: yearClassData.data,
        source:[],
        loading: false,
      });
    });
  }

  checkYearClass = (year_class_table_uuid) => {
    this.setState({ loading: true }, async () => {
      let subjectData = await subject_model.getSubjectBy({
        year_class_table_uuid,
      });
    let activity_search = await activity_model.getActivityBy({year_class_table_uuid})
      activity_search.data.map((item)=> subjectData.data.push({
        subject_table_uuid:item.activity_table_uuid,
        subject_code:item.activity_code,
        subject_name:item.activity_name
      }))
      this.setState({
        subjectData: subjectData.data,
        source: subjectData.data,
        loading: false,
      });
    });
  }

  render() {
    return (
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/curriculum"
          >
            ข้อมูลหลักสูตรแผนการเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลหลักสูตรแผนการเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลหลักสูตรแผนการเรียน"} className="shadow-3">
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
                        rows={8} cols={30}
                        required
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
                          this.checkSchoolYearClass(e.target.value);
                          this.setState({ school_table_uuid: e.target.value });
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        placeholder="เลือกโรงเรียน"
                        filter
                        required
                        disabled={this.state.schoolData.length == 1}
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
                        required
                        placeholder="เช่น 2566 , 2567"
                        keyfilter="int"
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
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <Card title="จัดวิชาหลักสูตร" className="mt-4 shadow-3">
            <Row>
              <Col md={12}>
                <Row> 
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_table_uuid}
                        options={this.state.yearClassData}
                        onChange={(e) => {
                          this.checkYearClass(e.target.value);
                          this.setState({ year_class_table_uuid: e.target.value });
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        //showClear
                        placeholder="เลือกระดับชั้น"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <PickList
                      source={this.state.source}
                      target={this.state.target}
                      onChange={this._onChange}
                      sourceHeader="วิชาทั้งหมด"
                      targetHeader="วิชาที่เลือก"
                      sourceStyle={{ height: "300px" }}
                      targetStyle={{ height: "300px" }}
                      itemTemplate={this.itemTemplate}
                      sourceFilterPlaceholder="ชื่อวิชา"
                      targetFilterPlaceholder="ชื่อวิชา"
                      filter
                      filterBy="subject_name"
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
            <Button
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to="/curriculum">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default InsertComponent;
