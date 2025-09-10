import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, InputText, InputTextarea, Dropdown, Button } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { PerformanceModel, TitleModel } from "../../models/base";
import { UploadModel } from "../../models/upload";
const performance_model = new PerformanceModel();
const title_model = new TitleModel();
const upload_model = new UploadModel();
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

      let performance = await performance_model.getPerformanceById({
        performance_table_uuid: code,
      });
      let titleData = await title_model.getTitleBy();

      const {
        performance_table_uuid,
        performance_name,
        performance_date,
        performance_end_date,
        performance_type,
        responsible_person,
        file_type,
        file_name,
        description,
      } = performance.data[0];
      this.setState({
        performance: performance.data,
        eNumPerformanceType: titleData.eNum.enum_performance_type,
        performance_table_uuid,
        performance_name,
        performance_date: dateFormat.toFormat(performance_date, "YYYY-MM-DD"),
        performance_end_date: dateFormat.toFormat(performance_end_date, "YYYY-MM-DD"),
        performance_type,
        responsible_person,
        file_type,
        file_name,
        description,
      });
      this.state.loading = false;
    });

  downloadFile = async () => {
    let nameFile = this.state.file_name;
    const fileLoad = await upload_model.getUpload(nameFile);
  };

  render() {
    const ftDownloadFile = () => {
      if (this.state.file_name) {
        return (
          this.state.file_name && (
            <div className="card flex justify-content-center">
              <Button
                label="ดาวน์โหลดไฟล์"
                style={{ height: "2.5rem" }}
                className={" p-inputtext-sm col-12"}
                icon="pi pi-download"
                severity="success"
                onClick={this.downloadFile}
              />
            </div>
          )
        );
      } else {
        return (
          true && (
            <div className="card flex justify-content-center">
              <Button
                label="ดาวน์โหลดไฟล์"
                style={{ height: "2.5rem" }}
                className={" p-inputtext-sm col-12"}
                icon="pi pi-download"
                severity="success"
                onClick={this.downloadFile}
                disabled
              />
            </div>
          )
        );
      }
    };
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
            to="/performance"
          >
            ข้อมูลปฏิบัติงาน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลปฏิบัติงาน
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลปฏิบัติงาน"} className="shadow-3">
          <Row>
            <Col md={6}>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อการปฏิบัติงาน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.performance_name || ""}
                      onChange={(e) =>
                        this.setState({ performance_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วันเดือนปี ที่เริ่ม{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.performance_date,
                        "DD/MM/YYYY"
                      )}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="w-full p-inputtext-sm col-12"
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี"
                      sort
                      Single
                      onOpenPickNewDate={false}
                      monthYearSeparator="  |  "
                      showOtherDays
                      format="DD/MM/YYYY"
                      containerStyle={{
                        width: "100%",
                      }}
                      onChange={(e) => {
                        this.setState({
                          performance_date: e?.format?.("YYYY-MM-DD"),
                        });
                      }}
                      calendarPosition="bottom-center"
                      required={true}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วันเดือนปี ที่สิ้นสุด{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.performance_end_date,
                        "DD/MM/YYYY"
                      )}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="w-full p-inputtext-sm col-12"
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี"
                      sort
                      Single
                      onOpenPickNewDate={false}
                      monthYearSeparator="  |  "
                      showOtherDays
                      format="DD/MM/YYYY"
                      containerStyle={{
                        width: "100%",
                      }}
                      onChange={(e) => {
                        this.setState({
                          performance_end_date: e?.format?.("YYYY-MM-DD"),
                        });
                      }}
                      calendarPosition="bottom-center"
                      required={true}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทปฏิบัติงาน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.performance_type}
                      options={this.state.eNumPerformanceType}
                      onChange={(e) => {
                        this.setState({ performance_type: e.target.value });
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
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ผู้รับผิดชอบ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.responsible_person || ""}
                      onChange={(e) =>
                        this.setState({ responsible_person: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ดาวน์โหลดไฟล์
                    </label>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>{ftDownloadFile()}</FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รายละเอียด
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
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
                        disabled
                      />
                    </div>
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อไฟล์
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_name || ""}
                      onChange={(e) =>
                        this.setState({ file_name: e.target.value })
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
                      ประเภทไฟล์ที่เก็บ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_type || ""}
                      onChange={(e) =>
                        this.setState({ file_type: e.target.value })
                      }
                      disabled
                    />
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

export default InsertComponent;
