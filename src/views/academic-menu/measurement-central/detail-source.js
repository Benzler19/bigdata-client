import React from "react"
import { Link, } from "react-router-dom"
import { Card, Button, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import {
  SourceModel,
  MeasurementCentralModel,
  MeasurementModel,
} from "../../../models"
import { Col, FormGroup, Row } from "reactstrap"
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
const source_model = new SourceModel()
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
      source_table_uuid: "",
      source_name: "",
      is_active: 1,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      const source = await source_model.getSourceById({
        source_table_uuid: code,
      })
      let { source_table_uuid, source_name, is_active } = source.data[0] || {}
      const measurement =
        await measurement_central_model.getMeasurementCentralById({
          source_table_uuid,
        })
      const measurement_list = await measurement_model.getMeasurementById({
        codein: measurement.data.map(
          (item) => item.measurement_central_table_uuid
        ),
      })

      let update_measurement = measurement.data.map((item, idx) => ({
        ...item,
        measurement_list: measurement_list.data.filter(
          (value) => value.ref_id == item.measurement_central_table_uuid
        ),
      }))
      update_measurement.sort((a, b) => {
        return a.class_year_text.localeCompare(b.class_year_text, "th", {
          numeric: true,
        })
      })

      console.log(update_measurement)
      this.setState({
        code,
        source_table_uuid,
        source_name,
        measurement: update_measurement,
      })
    })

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
        <span>
          <Link
            style={{ textDecoration: "none" }}
            to={`/measurement-central/view-measurement/${this.state.code}`}
          >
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
    let status = [
      { id: 0, value: "ไม่ใช้งาน" },
      { id: 1, value: "ใช้งาน" },
    ]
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
            to="/measurement-central/view-measurement"
          >
            ดัชนี้ชี้วัด
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียด
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดสาระแกนกลาง"}>
          <Row>
            <Col md={12}>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <label>ชื่อสาระแกนกลาง</label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.source_name || ""}
                      onChange={(e) =>
                        this.setState({
                          source_name: e.target.value,
                        })
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
          <div style={{ height: "600px", overflow: "auto" }}>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th width={70}>ชั้น</th>
                  <th width={70}>ตัวชี้วัด</th>
                  <th width={80}>สาระแกนกลาง</th>
                </tr>
              </thead>
              <tbody>
                {this.state.measurement?.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <tr>
                      <td rowSpan={item.measurement_list.length}>{item.class_year_text}</td>
                      {item.measurement_list.map((value, index) => {
                        if (index === 0)
                          return (
                            <td key={index}  style={{ whiteSpace: "pre-line" }}>
                              {value.measurement}
                            </td>
                          )
                      })}
                      {item.measurement_list.map((value, index) => {
                        if (index === 0)
                          return (
                            <td key={index} style={{ whiteSpace: "pre-line" }}>
                              {value.source_central}
                            </td>
                          )
                      })}
                    </tr>
                      {item.measurement_list.map((value, index) => {
                        if (index > 0)
                          return (
                            <tr>
                              <td
                                key={index}
                                style={{ whiteSpace: "pre-line" }}
                              >
                                {value.measurement}
                              </td>
                              <td style={{ whiteSpace: "pre-line" }}>
                                {value.source_central}
                              </td>
                            </tr>
                          )
                      })}
                  </React.Fragment>
                ))}
                {/* {this.state.measurement?.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.class_year_text}</td>
                    {item.measurement_list.map((value, index) => (
                      <React.Fragment key={index}>
                        <td style={{ whiteSpace: "pre-line" }}>
                          {value.measurement}
                        </td>
                        <td style={{ whiteSpace: "pre-line" }}>
                          {value.source_central}
                        </td>
                      </React.Fragment>
                    ))}
                  </tr>
                ))} */}
              </tbody>
            </table>
          </div>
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
      </>
    )
  }
}

export default InsertComponent
