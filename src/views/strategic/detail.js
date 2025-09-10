import React from "react";
import { Link } from "react-router-dom";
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
  InputNumber,
  Image,
  InputTextarea,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import imgNull from "../../assets/image/img_null.jpeg";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { StrategicModel } from "../../models/base";
const strategic_model = new StrategicModel();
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
            รายละเอียดกลยุทธ์
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดกลยุทธ์"} className="shadow-3">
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
                      disabled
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
                      disabled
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
                      disabled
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
                      disabled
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
                        disabled
                      />
                    </div>
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
      </>
    );
  }
}

export default DetailComponent;
