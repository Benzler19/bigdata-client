import React from "react";
import Resizer from "react-image-file-resizer";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputNumber,
  Image,
  InputTextarea,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Input, Row } from "reactstrap";
import imgNull from "../../assets/image/img_null.jpeg";
import { StrategicModel } from "../../models/base";
const strategic_model = new StrategicModel();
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
      base64StringFirst: "",
      imgNull: imgNull,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      this.setState({
        edu_dev_plan_table_uuid: code,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const strategicObject = {
      edu_dev_plan_table_uuid: this.state.edu_dev_plan_table_uuid,
      strategic: this.state.strategic,
      strategic_name: this.state.strategic_name,
      amount_project: this.state.amount_project,
      budget: this.state.budget,
      description: this.state.description,
      create_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await strategic_model.insertStrategic(
            strategicObject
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
            เพิ่มข้อมูลกลยุทธ์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลกลยุทธ์"} className="shadow-3">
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
            <Button
              type=""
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

export default InsertComponent;
