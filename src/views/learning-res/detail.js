import React from "react";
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
  InputTextarea,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { LearningResModel, SchoolModel, TitleModel } from "../../models/base";
const learning_res_model = new LearningResModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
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

      let learning_res = await learning_res_model.getLearningResById({
        learning_res_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      const {
        learning_res_table_uuid,
        learning_res_name,
        learning_res_type,
        description,
        use_amount,
        school_table_uuid,
        school_group_table_uuid,
        school_group_name,
      } = learning_res.data[0];
      this.setState({
        schoolData: schoolData.data,
        eNumLearningResType: titleData.eNum.enum_learning_res_type,
        learning_res: learning_res.data,
        learning_res_table_uuid,
        learning_res_name,
        learning_res_type,
        description,
        use_amount,
        school_table_uuid,
        school_group_table_uuid,
        school_group_name,
      });
      this.state.loading = false;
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
            onClick={(e) => this.props.history.goBack()}
          >
            ข้อมูลแหล่งการเรียนรู้
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลแหล่งการเรียนรู้
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลแหล่งการเรียนรู้"} className="shadow-3">
          <Row>
            <Col md={6}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.schoolData}
                      onChange={(e) => {
                        this.setState({ school_table_uuid: e.target.value });
                        this.checkSchoolGroup(e.target.value);
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      //showClear
                      filter
                      placeholder="เลือกโรงเรียน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      กลุ่ม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.school_group_name || ""}
                      onChange={(e) => {
                        this.setState({ school_group_name: e.target.value });
                      }}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อแหล่งการเรียนรู้{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.learning_res_name || ""}
                      onChange={(e) =>
                        this.setState({ learning_res_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทแหล่งเรียนรู้
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.learning_res_type}
                      options={this.state.eNumLearningResType}
                      onChange={(e) => {
                        this.setState({ learning_res_type: e.target.value });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      filter
                      placeholder="เลือกประเภท"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สถิติการใช้ จำนวนครั้ง/ปี
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      keyfilter="int"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.use_amount || ""}
                      onChange={(e) =>
                        this.setState({ use_amount: e.target.value })
                      }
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
                        type="text"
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
