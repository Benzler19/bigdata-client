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
import { InsigniaModel } from "../../models/base";
const insignia_model = new InsigniaModel();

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
      let insignia = await insignia_model.getInsigniaById({
        insignia_table_uuid: code,
      })
      const {
        insignia_table_uuid,
        insignia_name,
      } = insignia.data[0];
      this.setState({
        insignia_table_uuid,
        insignia_name,
      });
      this.state.loading = false;
    });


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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/insignia">
            ข้อมูลเครื่องราชอิสริยาภรณ์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>รายละเอียดข้อมูลเครื่องราชอิสริยาภรณ์</Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"รายละเอียดข้อมูลเครื่องราชอิสริยาภรณ์"} className={"shadow-3"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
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
                        value={this.state.insignia_name || ""}
                        onChange={(e) =>
                          this.setState({ insignia_name: e.target.value })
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
            <Link to="/insignia">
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
