import React from "react";
import { Link, NavLink } from "react-router-dom";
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
import { BehaviorModel, SchoolModel, TitleModel, DesirableCharacteristicsModel,StaffModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const behavior_model = new BehaviorModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const desirable_characteristics_model = new DesirableCharacteristicsModel()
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
      desirable :[]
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
      let behavior = await behavior_model.getBehaviorBy({desirable_characteristics_table_uuid:code});
      let desirable = await desirable_characteristics_model.getDesirableCharacteristicsById({desirable_characteristics_table_uuid:code});
      const {
        desirable_characteristics_table_uuid,
        desirable_characteristics_name,
        level,
        description,
        desirable_characteristicscol_status
      } = desirable.data[0];

      this.setState({
        enum_level: titleData.eNum.enum_level,
        enum_desirable_is_active: titleData.eNum.enum_desirable_is_active,
        school: school.data,
        code,
        behavior : behavior.data,
        desirable : desirable.data,
        desirable_characteristics_table_uuid,
        desirable_characteristics_name,
        desirable_characteristicscol_status,
        level,
        description,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const desirableObject = {
      desirable_characteristics_table_uuid: this.state.code,
      desirable_characteristics_name: this.state.desirable_characteristics_name,
      level: this.state.level,
      description: this.state.description,
      // school_table_uuid: this.state.school_table_uuid,
      is_active: true,
      desirable_characteristicscol_status : this.state.desirable_characteristicscol_status,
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
          const res = await desirable_characteristics_model.updateDesirableCharacteristicsById(desirableObject);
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

  _onDelete = (code) => {
    
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await behavior_model.deleteBehaviorById({ behavior_table_uuid: code })
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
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
                })
              }
            )
          }
        })}
    )
  }

  render() {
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
          <Link style={{ textDecoration: 'none' }} to={`/desirable-characteristics/update-behavior/${this.state.code}`}>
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
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขคุณลักษณะอันพึงประสงค์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขคุณลักษณะอันพึงประสงค์"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        คุณลักษณะ 
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.desirable_characteristics_name || ""}
                        onChange={(e) =>
                          this.setState({ desirable_characteristics_name: e.target.value })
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
                        ระดับชั้น 
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.level}
                        options={this.state.enum_level}
                        onChange={(e) =>
                          this.setState({ level: e.target.value })
                        }
                        optionLabel="name"
                        optionValue="id"
                        placeholder=""
                        //showClear
                        filter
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
                        สถานะ 
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.desirable_characteristicscol_status}
                        options={this.state.enum_desirable_is_active}
                        onChange={(e) => {
                          this.setState({ desirable_characteristicscol_status: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder=""
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                  <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        นิยาม
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
                <Row>
                <DataTable
                    value={this.state?.behavior}
                    tableStyle={{ minWidth: "50rem" }}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 20, 30, 50]}
                    header={header}
                    globalFilter={this.state.global_filter}
                    size="small"
                    className={"text-center"}
                  >
                    <Column field="behavior_name" header="พฤติกรรมบงชี้"></Column>
                    <Column field="credit" header="น้ำหนัก"></Column>
                    <Column field="full_score" header="คะแนนเต็ม"></Column>
                    <Column
                      field=""
                      body={(rowData) => (
                        <div>
                         {/* <i className="pi pi-trash" style={{ color: 'red' }}  /> */}
                         <i className="pi pi-trash" style={{ color: 'red' }} onClick={() => this._onDelete(rowData.behavior_table_uuid)} />

                        </div>
                      )}
                    />
                  </DataTable>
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
            <Link to="/desirable-characteristics">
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
