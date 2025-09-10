import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup,  Row } from "reactstrap";
import { ReligionModel} from "../../models/base";
const religion_model = new ReligionModel();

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
      let religion = await religion_model.getReligionById({
        religion_table_id: code,
      })
      const {
        religion_table_id,
        religion_name,
        religion_amout
      } = religion.data[0];
      this.setState({
        religion_table_id,
        religion_name,
        religion_amout
      });
      this.state.loading = false;
    });


  // _onDelete = (code) => {
  //   Swal.fire({
  //     title: "คุณแน่ใจหรือไม่ ?",
  //     text: "ยืนยันลบรายการนี้",
  //     icon: "warning",
  //     showCancelButton: true,
  //   }).then(
  //     ({ value }) => {
  //       value &&
  //       this.setState({ loading: false }, async () => {
  //         const res = await position_model.deletePositionById({
  //           position_table_uuid: code,
  //         });
  //         if (res.require) {
  //           Swal.fire({
  //             title: "ลบรายการแล้ว !",
  //             text: "",
  //             icon: "success",
  //             showConfirmButton: false,
  //             timer: 2000,
  //           }).then((v) => {
  //             this.props.history.goBack();
  //             this._fetchData();
  //           });
  //         } else {
  //           this.setState(
  //             {
  //               loading: false,
  //             },
  //             () => {
  //               Swal.fire({
  //                 title: "เกิดข้อผิดพลาด !",
  //                 text: "ไม่สามารถดำเนินการได้ !",
  //                 icon: "error",
  //               });
  //             }
  //           );
  //         }
  //       })}
  //   );
  // };

  // _changeSelected(val, name) {
  //   var state = this.state;
  //   state[name] = val.value;
  //   this.setState({
  //     ...state,
  //   });
  // }

  // checkSchoolYearClass = (item) => {
  //   this.setState({ }, async () => {
  //     let yearClassData = await year_class_model.getYearClassBy({
  //       school_table_uuid: item
  //     });
  //     this.setState({
  //       yearClassData: yearClassData.data,
  //     });
  //   });
  // }

  render() {
   
    return (
  
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/religion">
            ข้อมูลศาสนา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>รายละเอียดข้อมูลศาสนา</Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"รายละเอียดข้อมูลศาสนา"} className={"shadow-3"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อศาสนา <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.religion_name || ""}
                        onChange={(e) =>
                          this.setState({ religion_name: e.target.value })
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
                        จำนวนคนนับถือศาสนา <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="number"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.religion_amout || ""}
                        onChange={(e) =>
                          this.setState({ religion_amout: e.target.value })
                        }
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
              marginTop: "2rem",
              justifyContent: "end",
            }}
          >
            <Link to="/religion">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ย้อนกลับ"
              />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default DetailComponent;
