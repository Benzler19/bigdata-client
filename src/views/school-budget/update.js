import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  InputNumber,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { Col, FormGroup, Row } from "reactstrap";
import { SchoolBudgetModel, SchoolModel, TitleModel } from "../../models/base";
const title_model = new TitleModel();
const school_budget_model = new SchoolBudgetModel();
const school_model = new SchoolModel();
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
      let schoolBudgetData = await school_budget_model.getSchoolBudgetById({
        school_budget_table_uuid: code,
      });
      let titleData = await title_model.getTitleBy();
      let schoolData = await school_model.getSchoolBy();
      const {
        school_table_uuid,
        school_budget_table_uuid,
        school_budget_type,
        school_budget_year,
        school_budget,
        description,
      } = schoolBudgetData.data[0];
      this.setState({
        enumSchoolBudget: titleData.eNum.enum_school_budget_type,
        schoolData: schoolData.data,
        school_table_uuid,
        school_budget_table_uuid,
        school_budget_type: parseInt(school_budget_type),
        school_budget_year,
        school_budget,
        description,
      });
      this.state.loading = false;
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const SchoolBudgetObject = {
      school_budget_table_uuid: this.state.school_budget_table_uuid,
      school_budget_year: this.state.school_budget_year,
      school_budget_type: this.state.school_budget_type,
      school_budget: this.state.school_budget,
      description: this.state.description,
      school_table_uuid: this.state.school_table_uuid,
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
          const res = await school_budget_model.updateSchoolBudgetById(
            SchoolBudgetObject
          );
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
        })}
    );
  };

  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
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
            to="/school-budget"
          >
            ข้อมูลการจัดสรรงบประมาณโรงเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลการจัดสรรงบประมาณโรงเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card
            title={"แก้ไขข้อมูลการจัดสรรงบประมาณโรงเรียน"}
            className={"shadow-3"}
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
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup className="p-fluid">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        งบประมาณ
                      </label>
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.school_budget}
                        onValueChange={(e) =>
                          this.setState({ school_budget: e.target.value })
                        }
                        minFractionDigits={2}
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
                        ปีงบประมาณ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.school_budget_year || ""}
                        onChange={(e) =>
                          this.setState({ school_budget_year: e.target.value })
                        }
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
                        ประเภทงบประมาณรายจ่าย{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_budget_type}
                        options={this.state.enumSchoolBudget}
                        onChange={(e) => {
                          this.setState({
                            school_budget_type: e.target.value,
                          });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({ description: e.target.value })
                          }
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
            <Link to="/school-budget">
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

export default UpdateComponent;
