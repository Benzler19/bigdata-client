import React from "react";
import Resizer from "react-image-file-resizer";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  Calendar,
  InputNumber,
  Image,
  InputTextarea,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import imgNull from "../../assets/image/img_null.jpeg";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { StrategicModel } from "../../models/base";
const strategic_model = new StrategicModel();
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
      base64StringFirst: "",
      attachment_table_uuid: "",
      imgNull: imgNull,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      let strategicData = await strategic_model.getStrategicById({
        strategic_table_uuid: code,
      });
      const {
        strategic_table_uuid,
        strategic,
        strategic_name,
        amount_project,
        budget,
        description,
        edu_dev_plan_table_uuid,
      } = strategicData.data[0];
      this.setState({
        strategic_table_uuid,
        edu_dev_plan_table_uuid,
        strategic,
        strategic_name,
        amount_project,
        budget,
        description,
        loading: false,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const strategicObject = {
      edu_dev_plan_table_uuid: this.state.edu_dev_plan_table_uuid,
      strategic_table_uuid: this.state.strategic_table_uuid,
      strategic: this.state.strategic,
      strategic_name: this.state.strategic_name,
      amount_project: this.state.amount_project,
      budget: this.state.budget,
      description: this.state.description,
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
          const res = await strategic_model.updateStrategicById(
            strategicObject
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
            to="/edu-dev-plan"
          >
            ข้อมูลแผนพัฒนาการศึกษา
          </Link>
          <Button
            className="p-button-text p-0"
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            onClick={() => this.props.history.goBack()}
          >
            รายละเอียดข้อมูลแผนพัฒนาการศึกษา
          </Button>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลกลยุทธ์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลกลยุทธ์"} className="shadow-3">
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ยุทธศาสตร์ / กลยุทธ์{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.strategic || ""}
                        onChange={(e) =>
                          this.setState({ strategic: e.target.value })
                        }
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
                        ชื่อ ยุทธศาสตร์ / กลยุทธ์
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.strategic_name || ""}
                        onChange={(e) =>
                          this.setState({ strategic_name: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        จำนวนโครงการรวม
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.amount_project || ""}
                        onChange={(e) =>
                          this.setState({ amount_project: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        งบประมาณรวม
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="p-fluid">
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.budget}
                        onValueChange={(e) =>
                          this.setState({ budget: e.target.value })
                        }
                        minFractionDigits={2}
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <div className="card flex justify-content-center">
                        <InputTextarea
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
            <Link
              to={`/edu-dev-plan/detail/${this.state.edu_dev_plan_table_uuid}`}
            >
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
