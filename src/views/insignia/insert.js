import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  InputNumber,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import {InsigniaModel} from "../../models/base"
const insignia_model = new InsigniaModel()
class InsertComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },

    }
  }

  async componentDidMount() {
    // this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      this.setState({
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const insigniaObject = {
        insignia_name : this.state.insignia_name,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await insignia_model.insertInsignia(insigniaObject)
          if (res.require) {
            Swal.fire({
              title: "เพิ่มรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack()
            //   this._fetchData()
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
            to="/insignia"
          >
            ข้อมูลเครื่องราชอิสริยาภรณ์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลเครื่องราชอิสริยาภรณ์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card
            title={"เพิ่มข้อมูลเครื่องราชอิสริยาภรณ์"}
            className="shadow-3"
          >
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={8}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อเครื่องราชอิสริยาภรณ์ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.insignia_name || ''}
                        onChange={(e) =>
                          this.setState({ insignia_name: e.target.value })
                        }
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
            <Link to="/insignia">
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
    )
  }
}

export default InsertComponent
