import React from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import Swal from "sweetalert2";
import { Card, Button, InputText, Dropdown, RadioButton } from "primereact";
import { Col, FormGroup, Input, Row } from "reactstrap";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { StudentModel } from "../../../models";
import { SubjectStructureModel } from "../../../models/academic";
import { Padding } from "@mui/icons-material";
const student_model = new StudentModel();
const subject_structure_model = new SubjectStructureModel();
const check_year_term = localStorage.getItem("check_year_term");
const check_year =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(0, 4)
    : "";
const check_term =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(5, check_year_term.length)
    : "";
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
      studentData: [],
      inputFields: [],
      nextId: 0,
      check_ins: 0,
      subject_structure_table_uuid: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code1, code2, code3, code4, code5 } = this.props.match.params;
      let school_table_uuid = localStorage.getItem("check_school_table_uuid");
      let studentData = await student_model.getStudentByClasroomId({
        classroom_table_uuid: code1,
      });
      let dataToPass = {};
      if (code1 != "" && code1 != null) {
        dataToPass.classroom_table_uuid = code1;
      }
      if (code2 != "" && code2 != null) {
        dataToPass.subject_table_uuid = code2;
      }
      if (check_year != "" && check_year != null && check_year != "unde") {
        dataToPass.academic_year_name = check_year;
      }
      if (check_term != "" && check_term != null && check_term != "ined") {
        dataToPass.academic_year_term = check_term;
      }
      if (code3 != "" && code3 != null) {
        dataToPass.academic_year_name = code3;
      }
      if (code4 != "" && code4 != null) {
        dataToPass.academic_year_term = code4;
      }
      let subjectStructureData = await subject_structure_model.getSubjectStructureBy(dataToPass);
      let { check_ins, inputFields } = this.state;
      check_ins = subjectStructureData.data != "" && subjectStructureData.data != null ? 1 : 0;
      if (check_ins === 1) {
        let newData = JSON.parse(subjectStructureData.data[0].subject_structure_data);
        let subject_structure_table_uuid = subjectStructureData.data[0].subject_structure_table_uuid;
        newData.map((item, index) => {
          inputFields.push({
            ...item,
            id: index,
          });
        });
        this.setState({
          subject_structure_table_uuid: subject_structure_table_uuid,
        });
      }
      this.setState({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        school_table_uuid: school_table_uuid,
        period_type: code5,
        check_ins: check_ins,
        loading: false,
      });
    });

  handleSubmit = (e) => {
    e.preventDefault();
    let newSetData = [];
    const { inputFields } = this.state;
    inputFields.map((item, index) => {
      newSetData.push({
        number_check: index,
        subject_structure_name: item.subject_structure_name,
        before_subject_structure: item.before_subject_structure,
        after_subject_structure: item.after_subject_structure,
        quiz_subject_structure_1: item.quiz_subject_structure_1,
        quiz_subject_structure_2: item.quiz_subject_structure_2,
      });
    });
    let subjectStructureObject = {
      subject_structure_data: JSON.stringify(newSetData),
      subject_structure_table_uuid: this.state.subject_structure_table_uuid,
      academic_year_name: check_year,
      academic_year_term: check_term,
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      period_type: this.state.period_type,
      create_by: username,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ is_loading: true }, async () => {
          let res;
          this.state.check_ins === 0
            ? (res = await subject_structure_model.insertSubjectStructure(subjectStructureObject))
            : (res = await subject_structure_model.updateSubjectStructureById(subjectStructureObject));
          if (res.require) {
            Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" });
            this.props.history.goBack();
          } else {
            this.setState({ is_loading: false }, () => {
              Swal.fire({
                title: "เกิดข้อผิดพลาด !",
                text: "ไม่สามารถดำเนินการได้ !",
                icon: "error",
              });
            });
          }
        });
    });
  };

  handleAddField = () => {
    const { inputFields, nextId } = this.state;
    this.setState({
      inputFields: [
        ...inputFields,
        {
          id: nextId,
          subject_structure_name: "",
          before_subject_structure: "",
          after_subject_structure: "",
          quiz_subject_structure_1: "",
          quiz_subject_structure_2: "",
        },
      ],
      nextId: nextId + 1,
    });
  };

  handleDeleteField = (index) => {
    const { inputFields } = this.state;
    const newArrayData = [...inputFields];
    newArrayData.splice(index, 1);
    this.setState((prevState) => ({
      inputFields: newArrayData,
      nextId: prevState.nextId - 1,
    }));
  };

  handleInputChange = (name, e, idx) => {
    let { inputFields } = this.state;
    inputFields[idx][name] = e.target.value;
    this.setState({ inputFields });
  };

  render() {
    const { permission_add } = this.props.PERMISSION;
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลโครงสร้างรายวิชา
            </Typography>
          </Breadcrumbs>
          <Card title={"บันทึกผลโครงสร้างรายวิชา"} className="shadow-3">
            <Row>
              <Col md={12} style={{ marginTop: "-1rem" }}>
                <FormGroup className="">
                  {this.state.inputFields.map((item, index) => (
                    <div key={item.id}>
                      <Row>
                        <Col md={3}>
                          <label htmlFor="locale-user" className="font-bold block mt-2">
                            ชื่อโครงสร้างรายวิชา <span style={{ color: "red" }}></span>
                          </label>
                          <InputText
                            type="text"
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                            }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={item.subject_structure_name}
                            onChange={(e) => this.handleInputChange("subject_structure_name", e, index)}
                          />
                        </Col>
                        <Col md={2}>
                          <label htmlFor="locale-user" className="font-bold block mt-2">
                            ก่อนกลางภาค <span style={{ color: "red" }}></span>
                          </label>
                          <InputText
                            type="text"
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                            }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={item.before_subject_structure}
                            onChange={(e) => this.handleInputChange("before_subject_structure", e, index)}
                          />
                        </Col>
                        <Col md={2}>
                          <label htmlFor="locale-user" className="font-bold block mt-2">
                            หลังกลางภาค <span style={{ color: "red" }}></span>
                          </label>
                          <InputText
                            type="text"
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                            }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={item.after_subject_structure}
                            onChange={(e) => this.handleInputChange("after_subject_structure", e, index)}
                          />
                        </Col>
                        <Col md={2}>
                          <label htmlFor="locale-user" className="font-bold block mt-2">
                            สอบกลางภาค <span style={{ color: "red" }}></span>
                          </label>
                          <InputText
                            type="text"
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                            }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={item.quiz_subject_structure_1}
                            onChange={(e) => this.handleInputChange("quiz_subject_structure_1", e, index)}
                          />
                        </Col>
                        <Col md={2}>
                          <label htmlFor="locale-user" className="font-bold block mt-2">
                            สอบปลายภาค <span style={{ color: "red" }}></span>
                          </label>
                          <InputText
                            type="text"
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                            }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={item.quiz_subject_structure_2}
                            onChange={(e) => this.handleInputChange("quiz_subject_structure_2", e, index)}
                          />
                        </Col>
                        <Col md={1}>
                          <Button
                            icon="pi pi-times"
                            severity="danger"
                            style={{
                              marginTop: "2rem",
                              height: "2.5rem",
                            }}
                            className="w-full"
                            onClick={() => this.handleDeleteField(index)}
                            raised
                          />
                        </Col>
                      </Row>
                    </div>
                  ))}
                </FormGroup>
              </Col>
              <Col md={12}>
                <input
                  type="button"
                  value="เพิ่มโครงสร้างรายวิชา"
                  severity="success"
                  style={{ height: "2.5rem", marginBottom: "" }}
                  onClick={this.handleAddField}
                  raised
                />
              </Col>
            </Row>
            <div
              style={{
                display: "flex",
                marginTop: "2rem",
                justifyContent: "end",
              }}
            >
              {permission_add === 1 ? (
                <Button style={{ height: "2.5rem" }} severity="success" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} />
              ) : null}
              <Button
                type=""
                style={{ height: "2.5rem" }}
                severity="danger"
                className={"m-1"}
                onClick={() => this.props.history.goBack()}
                label="ยกเลิก"
              />
            </div>
          </Card>
        </>
      </>
    );
  }
}

export default UpdateComponent;

const TableFixTh = styled.th`
  position: sticky;
  top: 0;
  z-index: 1;
  border-top: 1px;
`;
