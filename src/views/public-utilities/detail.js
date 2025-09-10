import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  InputText,
  InputTextarea,
  InputNumber,
  Dropdown,
  Button,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import {
  PublicUtilitiesModel,
  SchoolModel,
  TitleModel,
} from "../../models/base";
const public_utilities_model = new PublicUtilitiesModel();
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

      let publicUtilitiesData =
        await public_utilities_model.getPublicUtilitiesById({
          public_utilities_table_uuid: code,
        });

      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();

      const {
        school_table_uuid,
        fiscal_year,
        public_util_type,
        total_cost,
        description,
        budget_jan,
        budget_feb,
        budget_mar,
        budget_apr,
        budget_may,
        budget_jun,
        budget_jul,
        budget_aug,
        budget_sep,
        budget_oct,
        budget_nov,
        budget_dec,
        public_utilities_table_uuid,
      } = publicUtilitiesData.data[0];

      titleData.eNum.enum_public_utilities_type.map((e) => {
        if (public_util_type == e.id) {
          this.setState({
            NameEnum: e.name,
          });
        }
      });

      this.setState({
        schoolData: schoolData.data,
        eNumPublicUtilitiesType: titleData.eNum.enum_public_utilities_type,
        school_table_uuid,
        fiscal_year,
        public_util_type,
        total_cost,
        description,
        budget_jan,
        budget_feb,
        budget_mar,
        budget_apr,
        budget_may,
        budget_jun,
        budget_jul,
        budget_aug,
        budget_sep,
        budget_oct,
        budget_nov,
        budget_dec,
        public_utilities_table_uuid,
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
            ข้อมูลค่าสาธารนูปโภค
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลค่าสาธารนูปโภค
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลค่าสาธารนูปโภค"} className="shadow-3">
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
                      onChange={(e) =>
                        this.setState({ school_table_uuid: e.target.value })
                      }
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      filter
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
                      ประเภทค่าสาธารนูปโภค{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.public_util_type}
                      options={this.state.eNumPublicUtilitiesType}
                      onChange={(e) => {
                        this.setState({ public_util_type: e.target.value });
                        this.showNemeEnum(e.target.value);
                      }}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="เลือกประเภท"
                      //showClear
                      filter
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
                      ปีงบประมาณ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.fiscal_year || ""}
                      onChange={(e) =>
                        this.setState({ fiscal_year: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ค่าใช้จ่ายทั้งสิ้น
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.total_cost}
                      onValueChange={(e) =>
                        this.setState({ total_cost: e.target.value })
                      }
                      minFractionDigits={2}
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
                      รายละเอียด
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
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
        <Card title={this.state.NameEnum} className="shadow-3 mt-3">
          <Row>
            <Col md={4}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เดือนมกราคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_jan}
                      onValueChange={(e) =>
                        this.setState({ budget_jan: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนกุมภาพันธ์
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_feb}
                      onValueChange={(e) =>
                        this.setState({ budget_feb: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนมีนาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_mar}
                      onValueChange={(e) =>
                        this.setState({ budget_mar: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนเมษายน
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_apr}
                      onValueChange={(e) =>
                        this.setState({ budget_apr: e.target.value })
                      }
                      minFractionDigits={2}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={4}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เดือนพฤษภาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_may}
                      onValueChange={(e) =>
                        this.setState({ budget_may: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนมิถุนายน
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_jun}
                      onValueChange={(e) =>
                        this.setState({ budget_jun: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนกรกฎาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_jul}
                      onValueChange={(e) =>
                        this.setState({ budget_jul: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนสิงหาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_aug}
                      onValueChange={(e) =>
                        this.setState({ budget_aug: e.target.value })
                      }
                      minFractionDigits={2}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={4}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เดือนกันยายน
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_sep}
                      onValueChange={(e) =>
                        this.setState({ budget_sep: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนตุลาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_oct}
                      onValueChange={(e) =>
                        this.setState({ budget_oct: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนพฤศจิกายน
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_nov}
                      onValueChange={(e) =>
                        this.setState({ budget_nov: e.target.value })
                      }
                      minFractionDigits={2}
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
                      เดือนธันวาคม
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup className="p-fluid">
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget_dec}
                      onValueChange={(e) =>
                        this.setState({ budget_dec: e.target.value })
                      }
                      minFractionDigits={2}
                      disabled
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

export default InsertComponent;
