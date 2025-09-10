import React from "react";
import { Link } from "react-router-dom";
import { Card, Dropdown, Button, InputText, InputTextarea, InputNumber } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { Col, FormGroup, Row } from "reactstrap";
import { SubjectModel, LearningSubGroupModel, SchoolModel, YearClassModel, TitleModel } from "../../models/base";
const subject_model = new SubjectModel();
const learning_sub_group_model = new LearningSubGroupModel();
const school_model = new SchoolModel();
const year_class_model = new YearClassModel();
const title_model = new TitleModel();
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
      let subject = await subject_model.getSubjectById({
        subject_table_uuid: code,
      });
      let learningSubGroupData = await learning_sub_group_model.getLearningSubGroupBy();
      let schoolData = await school_model.getSchoolBy();
      let yearClassData = await year_class_model.getYearClassBy();
      let title_data = await title_model.getTitleBy();
      const {
        subject_table_uuid,
        subject_code,
        subject_name,
        year_class_table_uuid,
        credit,
        school_table_uuid,
        learning_sub_group_table_uuid,
        description,
        subject_type,
        hour,
      } = subject.data[0];
      this.setState({
        hour,
        subject_type,
        yearClassData: yearClassData.data,
        learningSubGroupData: learningSubGroupData.data,
        schoolData: schoolData.data,
        subject: subject.data,
        subject_table_uuid,
        year_class_table_uuid,
        subject_code,
        subject_name,
        credit,
        school_table_uuid,
        learning_sub_group_table_uuid,
        description,
        enumSubjectType: title_data.eNum.enum_subject_type,
      });
      this.state.loading = false;
    });

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/subject">
            ข้อมูลวิชา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลวิชา
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลวิชา"} className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      รหัสวิชา <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.subject_code || ""}
                      onChange={(e) => this.setState({ subject_code: e.target.value })}
                      required
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ชื่อวิชา <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.subject_name || ""}
                      onChange={(e) => this.setState({ subject_name: e.target.value })}
                      required
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ประเภทวิชา <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.subject_type}
                      options={this.state.enumSubjectType}
                      onChange={(e) => {
                        this.setState({
                          subject_type: e.target.value,
                        });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      filter
                      placeholder="เลือกประเภทวิชา"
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
                        this.setState({ school_table_uuid: e.target.value });
                        this.checkSchoolYearClass(e.target.value);
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      filter
                      required
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup className="p-fluid">
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      หน่วยกิต <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.credit}
                      onValueChange={(e) => this.setState({ credit: e.target.value })}
                      minFractionDigits={1}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup className="p-fluid">
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      คาบ / ภาคเรียน
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.hour}
                      onValueChange={(e) => this.setState({ hour: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      กลุ่มสาระการเรียนรู้ <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.learning_sub_group_table_uuid}
                      options={this.state.learningSubGroupData}
                      onChange={(e) => {
                        this.setState({
                          learning_sub_group_table_uuid: e.target.value,
                        });
                      }}
                      optionLabel="learning_sub_group_name"
                      optionValue="learning_sub_group_table_uuid"
                      filter
                      placeholder="เลือกกลุ่ม"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ระดับชั้น <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.year_class_table_uuid}
                      options={this.state.yearClassData}
                      onChange={(e) => {
                        this.setState({
                          year_class_table_uuid: e.target.value,
                        });
                      }}
                      optionLabel="year_class_name"
                      optionValue="year_class_table_uuid"
                      //showClear
                      filter
                      placeholder="เลือกระดับชั้น"
                      disabled
                    />
                  </FormGroup>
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
                        type="text"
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
        <div
          style={{
            display: "flex",
            marginTop: "1rem",
            justifyContent: "end",
          }}
        >
          <Link to="/subject">
            <Button type="" severity="secondary" className={"m-1"} label="ย้อนกลับ" />
          </Link>
        </div>
      </>
    );
  }
}

export default DetailComponent;
