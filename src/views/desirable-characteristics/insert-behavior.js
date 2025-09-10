import React from "react";
import { Link, NavLink,useLocation  } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  InputNumber,
  DataTable,
  Column,
  Menu,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import { BehaviorModel, SchoolModel, TitleModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const behavior_model = new BehaviorModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
     
      let school = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      this.setState({
        enum_level: titleData.eNum.enum_level,
        enum_desirable_is_active: titleData.eNum.enum_desirable_is_active,
        school: school.data,
        code: code
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const behaviorObject = {
      
      behavior_name: this.state.behavior_name,
      desirable_characteristics_table_uuid: this.state.code,
      credit: this.state.credit,
      full_score: this.state.full_score,
      school_table_uuid: this.state.school_table_uuid,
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
          const res = await behavior_model.insertBehavior(behaviorObject);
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

  render() {
    const isInsertPage = this.props.location.pathname === "/desirable-characteristics/insert";
    const isUpdatePage = this.props.location.pathname.includes("/desirable-characteristics/update/");

    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        <span >
          <Link style={{ textDecoration: 'none' }} to='/desirable-characteristics/insert-behavior'>
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "auto" }}
              className={""}
              label="เพิ่ม"
              severity="success"
              rounded
              size="small"
            />
          </Link>
        </span>
      </div>
    )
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
            to="/desirable-characteristics"
          >
            คุณลักษณะอันพึงประสงค์
          </Link>
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to={`/desirable-characteristics/insert/${this.props.match.params.code}`}
          >
            เพิ่มคุณลักษณะอันพึงประสงค์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }} >
            เพิ่มพฤติกรรมบงชี้
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มพฤติกรรมบงชี้"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        พฤติกรรมบงชี้
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.behavior_name || ""}
                        onChange={(e) =>
                          this.setState({ behavior_name: e.target.value })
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
                        น้ำหนัก 
                      </label>
                      <InputText
                        type="number"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.credit || ""}
                        onChange={(e) =>
                          this.setState({ credit: e.target.value })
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
                        คะแนนเต็ม 
                      </label>
                      <InputText
                        type="number"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.full_score || ""}
                        onChange={(e) =>
                          this.setState({ full_score: e.target.value })
                        }
                        required
                      />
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
            <Link to={`/desirable-characteristics/insert/${this.props.match.params.code}`}>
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
