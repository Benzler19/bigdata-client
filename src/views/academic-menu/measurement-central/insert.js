import React from "react"
import { Link} from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, InputTextarea } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { MeasurementCentralModel, MeasurementModel} from "../../../models"
import { Col, FormGroup, Row } from "reactstrap"
const measurement_central_model = new MeasurementCentralModel()
const measurement_model = new MeasurementModel()
class InsertComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      check_ins: 0,
      measurement_list: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let measurement_central =
        await measurement_central_model.getMeasurementCentralById({
          measurement_central_table_uuid: code,
        })
      let {
        measurement_central_table_uuid,
        class_year_text,
        standard,
        measurement,
        source_central,
        is_active,
      } = measurement_central.data[0] || {}
      let measurement_list = await measurement_model.getMeasurementById({
        ref_id: measurement_central_table_uuid,
      })
      this.setState({
        measurement_list: measurement_list.data || [],
        code,
        measurement_central_table_uuid,
        class_year_text,
        standard,
        measurement,
        source_central,
        is_active,
        check_ins: measurement_central.data != "" ? 1 : 0,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const measurement_central_object = {
      measurement_central_table_uuid: this.state.measurement_central_table_uuid,
      source_table_uuid: this.state.code,
      class_year_text: this.state.class_year_text,
      standard: this.state.standard,
      is_active: this.state.is_active,
      measurement_list: this.state.measurement_list
    }
    if (this.checkSubmit()) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันเพิ่มรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            let res
            this.state.check_ins === 0
              ? (res = await measurement_central_model.insertMeasurementCentral(
                  measurement_central_object
                ))
              : (res =
                  await measurement_central_model.updateMeasurementCentralById(
                    measurement_central_object
                  ))
            if (res.require) {
              Swal.fire({
                title: "เพิ่มรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.props.history.goBack()
                this._fetchData()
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
          })
      })
    }
  }

  checkSubmit = () => {
    // if (
    //   this.state.class_year_text === "" ||
    //   this.state.class_year_text === undefined
    // ) {
    //   Swal.fire({
    //     title: "กรุณากรอกข้อมูลชั้นเรียน",
    //     text: "ไม่สามารถดำเนินการได้ !",
    //     icon: "warning",
    //   })
    //   return false
    // }
    // if (this.state.standard === "" || this.state.standard === undefined) {
    //   Swal.fire({
    //     title: "กรุณากรอกข้อมูลมาตรฐาน",
    //     text: "ไม่สามารถดำเนินการได้ !",
    //     icon: "warning",
    //   })
    //   return false
    // }
    // if (this.state.measurement === "" || this.state.measurement === undefined) {
    //   Swal.fire({
    //     title: "กรุณากรอกข้อมูลดัชนี้ชี้วัด",
    //     text: "ไม่สามารถดำเนินการได้ !",
    //     icon: "warning",
    //   })
    //   return false
    // }
    // if (
    //   this.state.source_central === "" ||
    //   this.state.source_central === undefined
    // ) {
    //   Swal.fire({
    //     title: "กรุณากรอกข้อมูล",
    //     text: "ไม่สามารถดำเนินการได้ !",
    //     icon: "warning",
    //   })
    //   return false
    // } else {
    //   return true
    // }
    return true
  }
  addMeasurement = () =>
    this.setState((state) => ({
      measurement_list: [
        ...state.measurement_list,
        {
          measurement: "",
          source_central: "",
          indicator: state.measurement_list.length
        },
      ],
    }))
  
  handleMeasurementList = (name,e,idx) =>
  {
    let {measurement_list} = this.state
    measurement_list[idx][name] = e.target.value
    this.setState({measurement_list})
  }
  render() {
    let status = [
      { id: 0, value: "ไม่ใช้งาน" },
      { id: 1, value: "ใช้งาน" },
    ]
    return (
      <>
      {console.log(this.state.measurement_list)}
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
            to="/measurement-central/view-measurement"
          >
            ดัชนี้ชี้วัด
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มดัชนีชี้วัด
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มดัชนีชี้วัด"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={1}>
                    <label>ชั้น</label>
                  </Col>
                  <Col md={5}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.class_year_text || ""}
                        onChange={(e) =>
                          this.setState({
                            class_year_text: e.target.value,
                          })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={1}>
                    <label>สถานะ</label>
                  </Col>
                  <Col md={5}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.is_active}
                        options={status}
                        onChange={(e) => {
                          this.setState({
                            is_active: e.target.value,
                          })
                        }}
                        optionLabel="value"
                        optionValue="id"
                        placeholder="เลือกสถานะการใช้งาน"
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={12}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        มาตรฐาน
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.standard || ""}
                          onChange={(e) =>
                            this.setState({
                              standard: e.target.value,
                            })
                          }
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
                <Row></Row>
              </Col>
            </Row>
            {this.state.measurement_list?.map((item,idx) => (
              <React.Fragment key = {idx}>
                <hr />
                <Row>
                  <Col md={12}>
                    <Row>
                      <Col md={12}>
                        <FormGroup>
                          <label
                            htmlFor="locale-user"
                            className="font-bold block mb-2"
                          >
                            ดัชนี้ชี้วัด
                          </label>
                          <div className="card flex justify-content-center">
                            <InputTextarea
                              type="text"
                              rows={5}
                              cols={30}
                              value={item.measurement || ""}
                              onChange={(e) =>this.handleMeasurementList("measurement",e,idx)}
                              
                            />
                          </div>
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row></Row>
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <Row>
                      <Col md={12}>
                        <FormGroup>
                          <label
                            htmlFor="locale-user"
                            className="font-bold block mb-2"
                          >
                            สาระแกนกลาง
                          </label>
                          <div className="card flex justify-content-center">
                            <InputTextarea
                              type="text"
                              rows={5}
                              cols={30}
                              value={item.source_central || ""}
                              onChange={(e) =>this.handleMeasurementList("source_central",e,idx)}
                            />
                          </div>
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row></Row>
                  </Col>
                </Row>
              </React.Fragment>
            ))}
            <Button
              type="button"
              icon="pi pi-plus"
              label="เพิ่มดัชนีชี้วัด"
              severity="success"
              text
              raised
              onClick={() => this.addMeasurement()}
            />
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
              type="button"
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={() => this.props.history.goBack()}
            />
          </div>
        </form>
      </>
    )
  }
}

export default InsertComponent
